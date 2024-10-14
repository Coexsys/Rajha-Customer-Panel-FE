import { useEffect, useState, useRef, useContext } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  DocumentEditorContainerComponent,
  Toolbar,
} from "@syncfusion/ej2-react-documenteditor";
import { Flex, Space, Button, Dropdown, Input, message, Select } from "antd";
import type { MenuProps } from "antd";
import { IconEye } from "@tabler/icons-react";
import { SEVERITIES } from "../../../lib/constants";
import { GlobalContext } from "../../../lib/context";
import request from "../../../utils/request";
import styles from "./styles.module.css";

interface Props {
  toggle: () => void;
}

DocumentEditorContainerComponent.Inject(Toolbar);

const DraftRequirementTab = ({ toggle }: Props) => {
  const [locked, setLocked] = useState<boolean>(false);
  const [title, setTitle] = useState<string>("");
  const [reqId, setReqId] = useState<string>("");
  const [severity, setSeverity] = useState<string>(SEVERITIES[0]);
  const [messageApi, contextHolder] = message.useMessage();
  const { currentProject } = useContext(GlobalContext);
  const navigate = useNavigate();
  const { id }: any = useParams();

  const blobToText = (blob: Blob) => {
    return new Promise((resolve, _) => {
      const reader = new FileReader();
      reader.onload = () => {
        resolve(reader.result);
      };
      reader.readAsText(blob);
    });
  };

  const fetchRequirement = async (reqId: string) => {
    try {
      if (reqId === "create") {
        setReqId("");
        setTitle("");
        setSeverity(SEVERITIES[0]);
        setLocked(false);
        if (editorRef.current) {
          editorRef.current.refresh();
        }
        return;
      }

      const result: any = await request.post("requirements/get", {
        reqId,
        projId: currentProject["project_id"],
      });

      if (result["req_id"]) {
        setReqId(result["req_id"]);
        setTitle(result["req_title"]);
        setSeverity(result["severity"]);
        if (editorRef.current) {
          editorRef.current.documentEditor.open(result["content"]);
        }
      } else {
        messageApi.error("Invalid Requirement");
        navigate(`${process.env.REACT_APP_BASE_URL || ""}/requirements/create`);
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
      await request.post("requirements/delete", { reqId });
      navigate(`${process.env.REACT_APP_BASE_URL || ""}/requirements/create`);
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
        const response: any = await request.post("requirements/create", {
          title,
          projId: currentProject["project_id"],
          content,
          severity,
        });
        navigate(
          `${process.env.REACT_APP_BASE_URL || ""}/requirements/${
            response["req_id"]
          }`
        );
      } else {
        await request.post("requirements/update", {
          reqId,
          title,
          projId: currentProject["project_id"],
          severity,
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

    fetchRequirement(id);
  }, [id]);

  let editorRef = useRef<DocumentEditorContainerComponent>(null);

  return (
    <Space direction="vertical" size="large" className={styles.main}>
      {contextHolder}
      <Flex align="center" justify="space-between">
        <Flex align="center" gap={16}>
          {id !== "create" && (
            <Flex align="center" gap={8}>
              <p className={styles.heading}>REQ ID:</p>
              <Input value={reqId} disabled={true} />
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

          <Flex align="center" gap={8}>
            <p className={styles.heading}>Severity</p>
            <Select
              value={severity}
              onChange={setSeverity}
              className={styles.select}
              disabled={locked}
            >
              {SEVERITIES.map((r: string) => (
                <Select.Option key={r} value={r}>
                  {r}
                </Select.Option>
              ))}
            </Select>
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

export { DraftRequirementTab };
