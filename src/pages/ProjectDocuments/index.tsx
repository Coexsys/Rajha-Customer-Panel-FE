import { useEffect, useState, useContext, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Select, message, Button, Modal, Input } from "antd";
import { FormLabel } from "../../components/common";
import {
  FileManagerComponent,
  Inject,
  NavigationPane,
  DetailsView,
  Toolbar,
  FileData,
  ContextMenu
} from "@syncfusion/ej2-react-filemanager";
import { DocumentEditorContainerComponent } from "@syncfusion/ej2-react-documenteditor";
import { GlobalContext } from "../../lib/context";
import request from "../../lib/request";

interface CustomFileData extends FileData {
  docId?: string | number;
  category?: string;
  content?: string;
  createdBy?: string;
  createdAt?: string;
  updatedBy?: string;
  updatedAt?: string;
  fileType?: string;
  isExtractable?: boolean;
  filePath?: string;
}

const ProjectDocuments = () => {
  const fmRef = useRef<FileManagerComponent>(null);
  const { currentProject, setCurrentProject, projects } =
    useContext(GlobalContext);
  const [loading, setLoading] = useState<boolean>(true);
  const [deleteConfirmVisible, setDeleteConfirmVisible] = useState<boolean>(false);
  const [fileToDelete, setFileToDelete] = useState<CustomFileData | null>(null);
  const [renameDialogVisible, setRenameDialogVisible] = useState<boolean>(false);
  const [fileToRename, setFileToRename] = useState<CustomFileData | null>(null);
  const [newFileName, setNewFileName] = useState<string>("");
  const [moveDialogVisible, setMoveDialogVisible] = useState<boolean>(false);
  const [fileToMove, setFileToMove] = useState<CustomFileData | null>(null);
  const [targetFolder, setTargetFolder] = useState<string>("0");
  const [downloadModalVisible, setDownloadModalVisible] = useState<boolean>(false);
  const [fileToDownload, setFileToDownload] = useState<CustomFileData | null>(null);

  const editorRef = useRef<DocumentEditorContainerComponent>(null);
  const [currentFolder, setCurrentFolder] = useState("0");
  const [fileInputExists, setFileInputExists] = useState(false);

  const onChangeProject = (value: number) => {
    setCurrentProject(
      projects.find((r) => r["project_id"] == value) || projects[0]
    );
  };

  const folders: CustomFileData[] = [
    {
      hasChild: true,
      id: "0",
      isFile: false,
      name: currentProject["project_name"],
      parentId: undefined,
      type: "folder",
    },
    {
      hasChild: false,
      id: "1",
      isFile: false,
      name: "Requirements",
      parentId: "0",
      type: "folder",
    },
    {
      hasChild: false,
      id: "2",
      isFile: false,
      name: "Assumptions",
      parentId: "0",
      type: "folder",
    },
  ];
  const [data, setData] = useState<CustomFileData[]>(folders);
  const navigate = useNavigate();
  const onOpenFile = async ({ fileDetails }: any) => {
    if (!fileDetails.isFile)  {
      fmRef.current?.enableToolbarItems(["Upload"]);
      fmRef.current?.disableToolbarItems(["CopyLink", "Delete", "Rename", "Move"]);
      return;
    }
    const fileType = fileDetails.type || '';
    const isDocx = fileType.toLowerCase() === 'docx';
  

    // Check if file is extractable
    if (isDocx) {
      const url = `/${fileDetails["category"]}/${fileDetails["docId"]}`;
      navigate(url);
    } else {
      // For non-extractable files, show download dialog
      setFileToDownload(fileDetails);
      setDownloadModalVisible(true);
    }
  };
  

  const handleDownloadFile = async () => {
    if (!fileToDownload) return;
    
    try {
      const loadingMsg = message.loading('Preparing download...', 0);
      
      // Make API call to get download URL
      const result: any = await request.post("projects/get-file-download", {
        project_id: currentProject["project_id"],
        category: fileToDownload.category,
        docId: fileToDownload.docId,
        filePath: fileToDownload.content
      });
      
      loadingMsg();
      
      if (result && result.downloadUrl) {
        // Create a temporary anchor and trigger download
        const a = document.createElement('a');
        a.href = result.downloadUrl;
        a.download = fileToDownload.name;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        
        message.success('Download started');
      } else {
        throw new Error(result.message || 'Download failed');
      }
    } catch (error: any) {
      message.error(error.message || 'Failed to download file');
    } finally {
      setDownloadModalVisible(false);
      setFileToDownload(null);
    }
  };

  const onSelectFile = ({ fileDetails }: any) => {
    if (fileDetails.isFile) {
      fmRef.current?.enableToolbarItems(["CopyLink", "Delete", "Rename", "Move",]);
      fmRef.current?.disableToolbarItems(["Upload"]);
    } else {
      fmRef.current?.disableToolbarItems(["CopyLink", "Delete", "Rename", "Move",]);
      fmRef.current?.enableToolbarItems(["Upload"]);
    }
  };

  const onToolbarClick = (args: any) => {
    const { item, fileDetails } = args;
    
    // Prevent actions if no file or folder is selected
    if (!fileDetails || fileDetails.length === 0) {
      return;
    }
  
    const selectedFile = fileDetails[0];
  
    switch (item.properties.text) {
      case "Upload":
        args.cancel = true; 
        // Get the current path/folder
        const selectedFolder = !selectedFile.isFile 
          ? selectedFile.id 
          : currentFolder;

        // Make sure the selectedFolder is valid (1 or 2)
        if (selectedFolder !== "1" && selectedFolder !== "2") {
          message.error("Please select Requirements or Assumptions folder to upload files");
          return;
        }
  
        // Create file input only if it doesn't already exist
        const existingFileInput = document.getElementById("toolbar-file-upload");
        if (existingFileInput) {
          existingFileInput.remove();
        }
        
        const fileInput = document.createElement('input');
        fileInput.id = 'toolbar-file-upload';
        fileInput.type = 'file';
        // Support all file types
        fileInput.accept = '.docx,.doc,.pdf,.xlsx,.xls,.ppt,.pptx,.txt,.csv,.zip,.rar,.jpg,.jpeg,.png,.gif';
        fileInput.style.display = 'none';
        fileInput.onchange = (e: any) => {
          if (e.target.files && e.target.files.length > 0) {
            handleFileUpload(e.target.files[0], selectedFolder);
            // Remove the input after upload to prevent reuse
            // e.target.remove();
          } 
          fileInput.remove();

        };
        document.body.appendChild(fileInput);
        fileInput.click(); // Trigger file selection
        return;
  
      case "CopyLink":
        if (selectedFile.isFile) {
          let link;
          
          // Only create navigable links for extractable files
          if (selectedFile.isExtractable) {
            link = `${process.env.REACT_APP_FRONTEND_URL || ""}${
              process.env.REACT_APP_BASE_URL || ""
            }/${selectedFile["category"]}/${selectedFile["docId"]}`;
          } else {
            // For non-extractable files, just include file info
            link = `${process.env.REACT_APP_FRONTEND_URL || ""}${
              process.env.REACT_APP_BASE_URL || ""
            }/projects/documents/${selectedFile["docId"]}`;
          }
  
          navigator.clipboard.writeText(link);
          message.success("Copied");
        }
        break;
  
      case "Delete":
        if (selectedFile.isFile) {
          setFileToDelete(selectedFile);
          setDeleteConfirmVisible(true);
        }
        break;
  
      case "Rename":
        if (selectedFile.isFile) {
          setFileToRename(selectedFile);
          setNewFileName(selectedFile.name);
          setRenameDialogVisible(true);
        }
        break;
  
      case "Move":
        if (selectedFile.isFile) {
          setFileToMove(selectedFile);
          setTargetFolder(selectedFile.parentId === "1" ? "2" : "1");
          setMoveDialogVisible(true);
        }
        break;
    }
  };

  const handleDeleteFile = async () => {
    if (!fileToDelete) return;
    const loadingMsg = message.loading('Deleting file...', 0);
    try {
      // Make API call to delete the file
      const result: any = await request.post("projects/delete-document", {
        project_id: currentProject["project_id"],
        category: fileToDelete.category,
        docId: fileToDelete.docId
      });
      
      // Hide loading message
      loadingMsg();
      
      if (result && result.success) {
        message.success('File deleted successfully');
        
        // Remove the file from the data state
        setData(prevData => prevData.filter(item => 
          !(item.isFile && item.docId === fileToDelete.docId)
        ));
        
        // Refresh the file manager
        if (fmRef.current) {
          fmRef.current.refreshLayout();
        }
      } else {
        throw new Error(result.message || 'Delete failed');
      }
    } catch (error: any) {
      message.error(error.message || 'Failed to delete file');
    } finally {
      // Hide loading message
      loadingMsg();
      
      // Close the confirmation modal
      setDeleteConfirmVisible(false);
      setFileToDelete(null);
    }
  };

  const handleRenameFile = async () => {
    if (!fileToRename || !newFileName.trim()) return;
    const loadingMsg = message.loading('Renaming file...', 0);
    try {
      const result: any = await request.post("projects/rename-document", {
        project_id: currentProject["project_id"],
        category: fileToRename.category,
        docId: fileToRename.docId,
        newName: newFileName.trim()
      });
      
      loadingMsg();
      
      if (result && result.success) {
        message.success('File renamed successfully');
        
        // Update the file name in the data state
        setData(prevData => prevData.map(item => {
          if (item.isFile && item.docId === fileToRename.docId) {
            return { ...item, name: newFileName.trim() };
          }
          return item;
        }));
        
        // Refresh the file manager
        if (fmRef.current) {
          fmRef.current.refreshLayout();
        }
      } else {
        throw new Error(result.message || 'Rename failed');
      }
    } catch (error: any) {
      message.error(error.message || 'Failed to rename file');
    } finally {
      // Hide loading message
      loadingMsg();
      setRenameDialogVisible(false);
      setFileToRename(null);
      setNewFileName("");
    }
  };

  const handleMoveFile = async () => {
    if (!fileToMove || !targetFolder) return;

    // Get the category for the target folder
    let targetCategory = '';
    if (targetFolder === '1') {
      targetCategory = 'requirements';
    } else if (targetFolder === '2') {
      targetCategory = 'assumptions';
    } else {
      message.error('Invalid target folder');
      return;
    }
    const loadingMsg = message.loading('Moving file...', 0);
    try {
      const result: any = await request.post("projects/move-document", {
        project_id: currentProject["project_id"],
        sourceCategory: fileToMove.category,
        docId: fileToMove.docId,
        targetCategory: targetCategory
      });
      
      loadingMsg();
      
      if (result && result.success) {
        message.success('File moved successfully');
        
        // Update the file in the data state
        setData(prevData => prevData.map(item => {
          if (item.isFile && item.docId === fileToMove.docId) {
            return { 
              ...item, 
              parentId: targetFolder,
              category: targetCategory,
              docId: result.newDocId,
              type: result.type, 
            };
          }
          return item;
        }));
        
        // Refresh the file manager
        if (fmRef.current) {
          fmRef.current.refreshLayout();
        }
      } else {
        throw new Error(result.message || 'Move failed');
      }
    } catch (error: any) {
      message.error(error.message || 'Failed to move file');
    } finally {
      loadingMsg();
      setMoveDialogVisible(false);
      setFileToMove(null);
      setTargetFolder("0");
    }
  };

  const handleFileUpload = async (file: File, folderId: string) => {
    if (!currentProject || !currentProject["project_id"]) {
      message.error('Please select a project before uploading files');
      return;
    }
    const allowedExtensions = ['.pdf', '.doc', '.docx', '.xlsx', '.xls', '.ppt', '.pptx', '.txt', '.csv', '.zip', '.rar', '.jpg', '.jpeg', '.png', '.gif'];
    const maxFileSize = 10 * 1024 * 1024; // 10MB in bytes
  
    // Get the file extension
    const fileExtension = getFileExtension(file.name);
    
    // Check if the file extension is allowed
    if (!allowedExtensions.includes(fileExtension.toLowerCase())) {
      message.error(`File type not allowed. Supported types: PDF, Word, Excel, PowerPoint, Image, Archive files`);
      return;
    }
    
    // Check file size
    if (file.size > maxFileSize) {
      message.error(`File size exceeds the 10MB limit. Current size: ${(file.size / (1024 * 1024)).toFixed(2)}MB`);
      return;
    }
    
    // Show loading message
    const loadingMsg = message.loading('Uploading file...', 0);
  
    try {
      // Determine category based on folderId
      let category = '';
      if (folderId === '1') {
        category = 'requirements';
      } else if (folderId === '2') {
        category = 'assumptions';
      } else {
        message.error('Please select a valid folder for upload');
        return;
      }
      
      // Create form data
      const formData = new FormData();
      formData.append('file', file);
      formData.append('project_id', currentProject["project_id"].toString());
      formData.append('folder_id', folderId);
      formData.append('category', category);
            
      // Make API call to upload
      const result: any = await request.post("projects/upload-document", formData);
      
      // Hide loading message
      loadingMsg();
      
      if (result && result.success) {
        message.success('File uploaded successfully');
        const docId = category === 'requirements' 
          ? result.req_id 
          : result.assumption_id;
          const extension = result.file_type;
        
        // Determine if the file is extractable
        const extractableTypes = ['.pdf', '.docx', '.doc', '.txt'];
        const isExtractable = extractableTypes.includes(extension.toLowerCase());
        
        // Add the new file to the data state
        const newFile: CustomFileData = {
          hasChild: false,
          id: String(Date.now()), // Ensure unique ID for the FileManager
          docId: docId,
          name: result.title,
          isFile: true,
          parentId: folderId,
          type: extension,
          fileType: extension,
          category: category,
          content: result.content || '',
          createdBy: result.createdBy || currentProject.created_by || '',
          createdAt: new Date().toISOString(),
          updatedBy: result.last_updated_by,
          updatedAt: result.last_update_date,
          isExtractable: result.is_extractable || isExtractable,
          filePath: result.file_path || ''
        };
        
        // Add the new file using a new array to prevent reference issues
        setData(prevData => [...prevData, newFile]);
  
        
        // Refresh the file manager
        if (fmRef.current) {
          fmRef.current.refreshLayout();
        }
      } else {
        loadingMsg();
        throw new Error(result.message || 'Upload failed');
      }
    } catch (error: any) {
      loadingMsg();
      message.error(error.message || 'Failed to upload file');
    }
  };
  
  // Helper function to get file extension
  const getFileExtension = (filename: string) => {
    return '.' + filename.split('.').pop();
  };
  
  // Add fileOpen event handler to track current folder
  const onFolderOpen = (args: any) => {
    if (!args.fileDetails.isFile) {
      setCurrentFolder(args.fileDetails.id);
    }
  };

  // Handler for created event to disable upload button on initial load
  const onCreated = () => {
    // Disable upload button on page load
    fmRef.current?.disableToolbarItems(["Upload", "Move"]);
  };

  // Custom renderer for file names to show icons and indicate clickable files
  const renderFileName = (data: CustomFileData) => {
    if (!data.isFile) return data.name;
    
    const isClickable = ( data.type == "docx") ? true: false;
    
    return (
      <span style={{ display: 'flex', alignItems: 'center' }}>
        <span 
          style={{ 
            color: isClickable ? '#1890ff' : 'inherit',
            cursor: isClickable ? 'pointer' : 'default',
            textDecoration: isClickable ? 'underline' : 'none'
          }}
        >
          {data.name}
        </span>
        {!isClickable && <span style={{ marginLeft: '5px', fontSize: '10px', color: '#999' }}>(Preview not available)</span>}
      </span>
    );
  };

  useEffect(() => {
    if (!currentProject["project_id"]) {
      setLoading(false);
      return;
    }

    (async function () {
      try {
        setLoading(true);
        const result: any = await request.post("projects/documents", {
          id: currentProject["project_id"],
        });
        const foldersCopy = [...folders]; // Create a shallow copy of folders
        const requirementFiles = result["requirements"].map((r: any) => {
          const fileType = r.type || 'docx';
          return {
            hasChild: false,
            id: `req_${r["req_id"]}`,  // Add a unique id
            docId: r["req_id"],
            isFile: true,
            name: r["req_title"],
            parentId: "1",
            type: fileType,
            category: "requirements",
            content: r["content"],
            createdBy: r["created_by"] || "",
            createdAt: r["creation_date"] || "",
            updatedBy: r["last_updated_by"] || "",
            updatedAt: r["last_update_date"] || "",
            filePath: r["file_path"] || ""
          };
        });
        
        const assumptionFiles = result["assumptions"].map((r: any) => {
          const fileType = r.type || 'docx';
          return {
            hasChild: false,
            id: `ass_${r["assumption_id"]}`,  // Add a unique id
            docId: r["assumption_id"],
            isFile: true,
            name: r["assumption_title"],
            parentId: "2",
            type: fileType,
            category: "assumptions",
            content: r["content"],
            createdBy: r["created_by"] || "",
            createdAt: r["creation_date"] || "",
            updatedBy: r["last_updated_by"] || "",
            updatedAt: r["last_update_date"] || "",
            filePath: r["file_path"] || ""
          };
        });
        
        // Combine the arrays using a new array
        setData([...foldersCopy, ...requirementFiles, ...assumptionFiles]);
  
        
        // setData([
        //   ...folders,
        //   ...result["requirements"].map((r: any) => {
        //     const fileType = r.type || 'docx';
              
        //     return {
        //       hasChild: false,
        //       docId: r["req_id"],
        //       isFile: true,
        //       name: r["req_title"],
        //       parentId: "1",
        //       type: fileType,
        //       category: "requirements",
        //       content: r["content"],
        //       createdBy: r["created_by"] || "",
        //       createdAt: r["creation_date"] || "",
        //       updatedBy: r["last_updated_by"] || "",
        //       updatedAt: r["last_update_date"] || "",
        //       filePath: r["file_path"] || ""
        //     };
        //   }),
        //   ...result["assumptions"].map((r: any) => {
        //     const fileType = r.type || 'docx';
              
        //     return {
        //       hasChild: false,
        //       docId: r["assumption_id"],
        //       isFile: true,
        //       name: r["assumption_title"],
        //       parentId: "2",
        //       type: fileType,
        //       category: "assumptions",
        //       content: r["content"],
        //       createdBy: r["created_by"] || "",
        //       createdAt: r["creation_date"] || "",
        //       updatedBy: r["last_updated_by"] || "",
        //       updatedAt: r["last_update_date"] || "",
        //       filePath: r["file_path"] || ""
        //     };
        //   })
        // ]);
      } catch (error: any) {
        message.error(error.message || "Something went wrong");
      } finally {
        setLoading(false);
      }
    })();
  }, [
    currentProject["project_id"],
    currentProject["schedule_start_date"],
    currentProject["schedule_end_date"],
  ]);

  if (loading) {
    return <div className="d-grid-center h-full">Loading...</div>;
  }
  if (!currentProject || !currentProject["project_id"]) {
    return (
      <div className="d-flex flex-column pt-6 pb-4 h-full overflow-hidden">
        <FormLabel label="Project" className="mb-4">
          <Select
            value={undefined}
            onChange={onChangeProject}
            style={{ width: 200 }}
            placeholder="Select a project"
          >
            {projects.map((project: any) => (
              <Select.Option key={project.project_id} value={project.project_id}>
                {project.project_name}
              </Select.Option>
            ))}
          </Select>
        </FormLabel>
        <div className="d-grid-center h-full">
          <div className="text-center">
            <h3>No Project Selected</h3>
            <p>Please select a project to view or upload documents.</p>
          </div>
        </div>
      </div>
    );
  }
  

  return (
    <div className="d-flex flex-column pt-6 pb-4 h-full overflow-hidden">
      <FormLabel label="Project" className="mb-4">
        <Select
          value={currentProject["project_id"]}
          onChange={onChangeProject}
          style={{ width: 200 }}
        >
          {projects.map((project: any) => (
            <Select.Option key={project.project_id} value={project.project_id}>
              {project.project_name}
            </Select.Option>
          ))}
        </Select>
      </FormLabel>

      <div className="flex-auto overflow-hidden">
        <FileManagerComponent
          ref={fmRef}
          id="psa-fm"
          fileSystemData={data as any}
          toolbarSettings={{ items: [ "Upload", "CopyLink", "Delete", "Rename", "Move"] }}
          toolbarClick={onToolbarClick}
          fileOpen={onOpenFile}
          fileSelect={onSelectFile}
          created={onCreated}
          // folderOpen={onFolderOpen}
          fileDropped={() => false}
          allowDragAndDrop={false}
          height="100%"
          showItemCheckBoxes={false}
          detailsViewSettings={{
            columns: [
              {
                field: "name",
                headerText: "Title",
                width: "250px",
                allowSorting: true,
                template: renderFileName,
              },
              {
                field: "docId",
                headerText: "ID",
                width: "100px",
                allowSorting: true,
              },
              {
                field: "type",
                headerText: "Type",
                width: "80px",
                allowSorting: true,
              },
              {
                field: "createdBy",
                headerText: "Created By",
                width: "100px",
                allowSorting: true,
              },
              {
                field: "createdAt",
                headerText: "Created At",
                width: "100px",
                allowSorting: true,
              },
              {
                field: "updatedBy",
                headerText: "Updated By",
                width: "100px",
                allowSorting: true,
              },
              {
                field: "updatedAt",
                headerText: "Updated At",
                width: "100px",
                allowSorting: true,
              },
            ],
          }}
          view="Details"
          allowMultiSelection={false}
          contextMenuSettings={{ visible: false }}
        >
          <Inject services={[NavigationPane, DetailsView, Toolbar]} />
        </FileManagerComponent>
      </div>

      {/* Delete Confirmation Modal */}
      <Modal
        title="Confirm Delete"
        open={deleteConfirmVisible}
        onOk={handleDeleteFile}
        onCancel={() => {
          setDeleteConfirmVisible(false);
          setFileToDelete(null);
        }}
        okText="Delete"
        okButtonProps={{ danger: true }}
      >
        <p>Are you sure you want to delete "{fileToDelete?.name}"?</p>
        <p>This action cannot be undone.</p>
      </Modal>

      {/* Rename Dialog */}
      <Modal
        title="Rename File"
        open={renameDialogVisible}
        onOk={handleRenameFile}
        onCancel={() => {
          setRenameDialogVisible(false);
          setFileToRename(null);
          setNewFileName("");
        }}
        okText="Rename"
      >
        <p>Enter new name for "{fileToRename?.name}":</p>
        <Input
          value={newFileName}
          onChange={(e) => setNewFileName(e.target.value)}
          className="w-full"
        />
      </Modal>

      {/* Move Dialog */}
      <Modal
        title="Move File"
        open={moveDialogVisible}
        onOk={handleMoveFile}
        onCancel={() => {
          setMoveDialogVisible(false);
          setFileToMove(null);
          setTargetFolder("0");
        }}
        okText="Move"
      >
        <p>Move "{fileToMove?.name}" to:</p>
        <Select
          value={targetFolder}
          onChange={(value) => setTargetFolder(value)}
          style={{ width: '100%' }}
        >
          <Select.Option value="1">Requirements</Select.Option>
          <Select.Option value="2">Assumptions</Select.Option>
        </Select>
      </Modal>

      {/* Download Dialog */}
      <Modal
        title="Download File"
        open={downloadModalVisible}
        onOk={handleDownloadFile}
        onCancel={() => {
          setDownloadModalVisible(false);
          setFileToDownload(null);
        }}
        okText="Download"
      >
        <p>This file type ({fileToDownload?.fileType || fileToDownload?.type}) cannot be previewed directly.</p>
        <p>Would you like to download "{fileToDownload?.name}"?</p>
      </Modal>

      <div
        style={{
          display: "none",
          height: "0px",
          width: "0px",
          overflow: "hidden",
          flexGrow: 0,
          flexShrink: 0,
        }}
      >
        <DocumentEditorContainerComponent
          ref={editorRef}
          height="0px"
          serviceUrl="https://services.syncfusion.com/react/production/api/documenteditor/"
          enableToolbar={false}
          locale="en-US"
        />
      </div>
    </div>
  );
};

export default ProjectDocuments;

