import { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Space, Button, message } from "antd";
import { GlobalContext } from "../../../lib/context";
import { IconEdit } from "@tabler/icons-react";
import request from "../../../utils/request";
import styles from "./styles.module.css";

interface Props {
  update: boolean;
  toggle: () => void;
}

const ExistingRequirementsTab = ({ update, toggle }: Props) => {
  const { currentProject } = useContext(GlobalContext);
  const [data, setData] = useState<any[]>([]);
  const [messageApi, contextHolder] = message.useMessage();
  const navigate = useNavigate();

  const onCreate = () => {
    navigate(`${process.env.REACT_APP_BASE_URL || ""}/requirements/create`);
    toggle();
  };

  useEffect(() => {
    (async function () {
      try {
        const response: any = await request.post("requirements/getall", {
          projId: currentProject["project_id"],
        });
        setData(response);
      } catch (error: any) {
        messageApi.error(error.message);
      }
    })();
  }, [currentProject["project_id"], update]);

  return (
    <Space direction="vertical" size="small" className={styles.main}>
      {contextHolder}
      <table className={styles.table}>
        <thead>
          <tr>
            <td>ID</td>
            <td>Title</td>
            <td>Severity</td>
            <td>Created At</td>
            <td>Created By</td>
            <td>Last Updated At</td>
            <td>Last Updated By</td>
            <td width={30} className={styles.textCenter}>
              Edit
            </td>
          </tr>
        </thead>
        <tbody>
          {data.length === 0 && (
            <tr>
              <td colSpan={8} className={styles.textCenter}>
                No Record
              </td>
            </tr>
          )}
          {data.map((r: any) => (
            <tr key={r["req_id"]}>
              <td>{r["req_id"]}</td>
              <td>{r["title"]}</td>
              <td>{r["severity"]}</td>
              <td>{r["created_at"]}</td>
              <td>{r["created_by"]}</td>
              <td>{r["updated_at"]}</td>
              <td>{r["updated_by"]}</td>
              <td className={styles.textCenter}>
                <div
                  onClick={() => {
                    navigate(
                      `${process.env.REACT_APP_BASE_URL || ""}/requirements/${
                        r["req_id"]
                      }`
                    );
                    toggle();
                  }}
                >
                  <IconEdit size={16} />
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <Button type="primary" onClick={onCreate}>
        Create
      </Button>
    </Space>
  );
};

export { ExistingRequirementsTab };
