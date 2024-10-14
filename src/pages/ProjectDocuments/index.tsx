import { useEffect, useState, useContext, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Space, Flex, Select, message } from "antd";
import {
  FileManagerComponent,
  Inject,
  NavigationPane,
  DetailsView,
  Toolbar,
  FileData,
} from "@syncfusion/ej2-react-filemanager";
import { DocumentEditorContainerComponent } from "@syncfusion/ej2-react-documenteditor";
import { GlobalContext } from "../../lib/context";
import { IconBan } from "@tabler/icons-react";
import request from "../../utils/request";
import styles from "./styles.module.css";

const ProjectDocuments = () => {
  const fmRef = useRef<FileManagerComponent>(null);
  const { currentProject, setCurrentProject, projects } =
    useContext(GlobalContext);
  const [loading, setLoading] = useState<boolean>(true);
  const [hasPermission, setHasPermission] = useState<boolean>(true);

  const editorRef = useRef<DocumentEditorContainerComponent>(null);

  const onChangeProject = (value: number) => {
    const proj = projects.filter((r) => r["project_id"] === value);

    if (proj.length === 0) {
      setCurrentProject(projects[0]);
    } else {
      setCurrentProject(proj[0]);
    }
  };

  const folders = [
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
    {
      hasChild: false,
      id: "3",
      isFile: false,
      name: "Deliverables",
      parentId: "0",
      type: "folder",
    },
  ];
  const [data, setData] = useState<FileData[]>(folders);
  const [messageApi, contextHolder] = message.useMessage();
  const navigate = useNavigate();

  const onOpenFile = async ({ fileDetails }: any) => {
    if (!fileDetails.isFile) return;

    const url = `${process.env.REACT_APP_BASE_URL || ""}/${
      fileDetails["category"]
    }/${fileDetails["docId"]}`;

    navigate(url);
  };

  const onSelectFile = ({ fileDetails }: any) => {
    if (fileDetails.isFile) {
      fmRef.current?.enableToolbarItems(["CopyLink", "Export"]);
    } else {
      fmRef.current?.disableToolbarItems(["CopyLink", "Export"]);
    }
  };

  const onToolbarClick = ({
    fileDetails,
    item,
  }: {
    fileDetails: any[];
    item: any;
  }) => {
    if (!fileDetails[0] || fileDetails[0]["isFile"] === false) {
      return;
    }

    if (item.properties.text === "CopyLink") {
      const link = `${process.env.REACT_APP_FRONTEND_URL || ""}${
        process.env.REACT_APP_BASE_URL || ""
      }/${fileDetails[0]["category"]}/${fileDetails[0]["docId"]}`;

      navigator.clipboard.writeText(link);

      messageApi.success("Copied");
    } else if (
      item.properties.text === "Export" &&
      editorRef.current !== null
    ) {
      editorRef.current.documentEditor.open(fileDetails[0]["content"]);
      editorRef.current.documentEditor.save(fileDetails[0]["name"], "Docx");
    }
  };

  useEffect(() => {
    (async function () {
      try {
        setLoading(true);
        const result: any = await request.post("projects/documents", {
          id: currentProject["project_id"],
        });
        setHasPermission(result["hasPermission"]);
        setData([
          ...folders,
          ...result["requirements"].map((r: any) => ({
            hasChild: false,
            docId: r["req_id"],
            isFile: true,
            name: r["req_title"],
            parentId: "1",
            type: ".docx",
            category: "requirements",
            content: r["content"],
            createdBy: r["created_by"] || "",
            createdAt: r["creation_date"] || "",
            updatedBy: r["last_updated_by"] || "",
            updatedAt: r["last_update_date"] || "",
          })),
          ...result["assumptions"].map((r: any) => ({
            hasChild: false,
            docId: r["assumption_id"],
            isFile: true,
            name: r["assumption_title"],
            parentId: "2",
            type: ".docx",
            category: "assumptions",
            content: r["content"],
            createdBy: r["created_by"] || "",
            createdAt: r["creation_date"] || "",
            updatedBy: r["last_updated_by"] || "",
            updatedAt: r["last_update_date"] || "",
          })),
          ...result["deliverables"].map((r: any) => ({
            hasChild: false,
            docId: r["id"],
            isFile: true,
            name: r["title"],
            parentId: "3",
            type: ".docx",
            category: "deliverables",
            content: r["content"],
            createdBy: r["created_by"] || "",
            createdAt: r["creation_date"] || "",
            updatedBy: r["last_updated_by"] || "",
            updatedAt: r["last_update_date"] || "",
          })),
        ]);
      } catch (error: any) {
        messageApi.error(error.message);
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
    return <>loading...</>;
  }

  if (!loading && !hasPermission) {
    return (
      <div className={styles.banned}>
        <p className={styles.typo}>
          <IconBan size={16} color="#f00" />
          You're Not Allowed to Access.
        </p>
        <p
          className={styles.back}
          onClick={() =>
            navigate(`${process.env.REACT_APP_BASE_URL || ""}/navigation`)
          }
        >
          Go Back
        </p>
      </div>
    );
  }

  return (
    <Space direction="vertical" size="middle" className={styles.main}>
      {contextHolder}
      <Flex align="center" gap={8}>
        <p className={styles.heading}>Project:</p>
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
      </Flex>

      <FileManagerComponent
        ref={fmRef}
        fileSystemData={data as any}
        toolbarSettings={{ items: ["CopyLink", "Export"] }}
        toolbarClick={onToolbarClick}
        contextMenuSettings={{ visible: false }}
        fileOpen={onOpenFile}
        fileSelect={onSelectFile}
        showItemCheckBoxes={false}
        detailsViewSettings={{
          columns: [
            {
              field: "name",
              headerText: "Title",
              width: "250px",
              allowSorting: true,
            },
            {
              field: "docId",
              headerText: "ID",
              width: "100px",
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
      >
        <Inject services={[NavigationPane, DetailsView, Toolbar]} />
      </FileManagerComponent>
      <div
        style={{
          display: "none",
          height: "0px",
          width: "0px",
          overflow: "hidden",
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
    </Space>
  );
};

export default ProjectDocuments;
