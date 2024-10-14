import { useEffect, useState, useRef, useContext } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  DocumentEditorContainerComponent,
  Toolbar,
} from "@syncfusion/ej2-react-documenteditor";
import { Flex, Space, Button, Dropdown, Input, message } from "antd";
import type { MenuProps } from "antd";
import { IconEye } from "@tabler/icons-react";
import { GlobalContext } from "../../../lib/context";
import request from "../../../utils/request";
import styles from "./styles.module.css";

interface Props {
  toggle: () => void;
}

DocumentEditorContainerComponent.Inject(Toolbar);

const RecordAssumptionsTab = ({ toggle }: Props) => {
  const [locked, setLocked] = useState<boolean>(false);
  const [title, setTitle] = useState<string>("");
  const [assumptionId, setAssumptionId] = useState<string>("");
  const [messageApi, contextHolder] = message.useMessage();
  const { currentProject } = useContext(GlobalContext);
  const navigate = useNavigate();
  const { id }: any = useParams();

  const blobToText = (blob: Blob) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        resolve(reader.result);
      };
      reader.readAsText(blob);
    });
  };

  const fetchAssumption = async (assumptionId: string) => {
    try {
      if (assumptionId === "create") {
        setAssumptionId("");
        setTitle("");
        setLocked(false);
        if (editorRef.current) {
          editorRef.current.refresh();
        }
        return;
      }

      const result: any = await request.post("assumptions/get", {
        assumptionId,
        projId: currentProject["project_id"],
      });

      if (result["assumption_id"]) {
        setAssumptionId(result["assumption_id"]);
        setTitle(result["assumption_title"]);
        if (editorRef.current) {
          editorRef.current.documentEditor.open(result["content"]);
        }
      } else {
        messageApi.error("Invalid Assumption");
        navigate(`${process.env.REACT_APP_BASE_URL || ""}/assumptions/create`);
      }
    } catch (error: any) {
      messageApi.error(error.message);
    }
  };

  const onToggleLock = () => {
    if (editorRef.current) {
      editorRef.current.documentEditor.isReadOnly = !locked;
      setLocked((prev) => !prev);
    }
  };

  const onDelete = async () => {
    try {
      await request.post("assumptions/delete", { assumptionId });
      navigate(`${process.env.REACT_APP_BASE_URL || ""}/assumptions/create`);
      setTimeout(toggle, 500);
    } catch (error: any) {
      messageApi.error(error.message);
    }
  };

  const onSubmit = async () => {
    if (!title || title.trim() === "") {
      messageApi.error("Title cannot be empty");
      return;
    }

    if (!editorRef.current) return;

    const blob = await editorRef.current.documentEditor.saveAsBlob("Sfdt");
    const content = await blobToText(blob);

    try {
      if (id === "create") {
        const response: any = await request.post("assumptions/create", {
          title,
          projId: currentProject["project_id"],
          content,
        });
        navigate(
          `${process.env.REACT_APP_BASE_URL || ""}/assumptions/${
            response["assumption_id"]
          }`
        );
      } else {
        await request.post("assumptions/update", {
          assumptionId,
          title,
          projId: currentProject["project_id"],
          content,
        });
      }
    } catch (error: any) {
      messageApi.error(error.message);
    }
  };

  const items: MenuProps["items"] = [
    {
      key: "1",
      label: (
        <div onClick={onToggleLock} className={styles.menu}>
          {locked ? "Unlock" : "Lock"}
        </div>
      ),
    },
    {
      key: "2",
      label: (
        <div onClick={onDelete} className={styles.menu}>
          Delete
        </div>
      ),
    },
  ];

  useEffect(() => {
    if (editorRef.current) {
      // editorRef.current.documentEditor.documentName = "title here";
      editorRef.current.documentEditor.pageOutline = "#E0E0E0";
      editorRef.current.documentEditor.acceptTab = true;
      editorRef.current.documentEditor.resize();
      editorRef.current.documentChange = () => {
        if (editorRef.current) {
          editorRef.current!.documentEditor.focusIn();
        }
      };
    }

    fetchAssumption(id);
  }, [id]);

  let editorRef = useRef<DocumentEditorContainerComponent>(null);

  return (
    <Space direction="vertical" size="large" className={styles.main}>
      {contextHolder}
      <Flex align="center" justify="space-between">
        <Flex align="center" gap={16}>
          {id !== "create" && (
            <Flex align="center" gap={8}>
              <p className={styles.heading}>Assumption ID:</p>
              <Input value={assumptionId} disabled={true} />
            </Flex>
          )}

          <Flex align="center" gap={8}>
            <p className={styles.heading}>Title</p>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              disabled={locked}
            />
          </Flex>

          {!locked && (
            <Button type="primary" onClick={onSubmit}>
              {id === "create" ? "Create" : "Save"}
            </Button>
          )}
        </Flex>

        {id !== "create" && (
          <Dropdown menu={{ items }} trigger={["click"]}>
            <Button icon={<IconEye color="#666" size={20} />}></Button>
          </Dropdown>
        )}
      </Flex>

      <DocumentEditorContainerComponent
        ref={editorRef}
        height="700px"
        serviceUrl="https://services.syncfusion.com/react/production/api/documenteditor/"
        enableToolbar={true}
        locale="en-US"
      />
    </Space>
  );
};

export { RecordAssumptionsTab };
