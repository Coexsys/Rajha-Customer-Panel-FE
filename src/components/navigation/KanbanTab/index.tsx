import { useContext, useEffect, useState } from "react";
import { Space, message } from "antd";
import {
  KanbanComponent,
  ColumnsDirective,
  ColumnDirective,
} from "@syncfusion/ej2-react-kanban";
import request from "../../../utils/request";
import { GlobalContext } from "../../../lib/context";
import { MILESTONES } from "../../../lib/constants";
import {
  IconMenu2,
  IconLoader,
  IconEye,
  IconRocket,
  IconCheck,
} from "@tabler/icons-react";
import styles from "./styles.module.css";

const KanbanTab = () => {
  const { currentProject, owners } = useContext(GlobalContext);
  const [tasks, setTasks] = useState<any[]>([]);
  const [messageApi, contextHolder] = message.useMessage();

  const processData = (tasks: any[]) => {
    const out: any[] = [];

    const resourceMap: any = {};

    owners.forEach((owner: any) => {
      resourceMap[owner.id] = owner.name;
    });

    tasks.forEach((task: any) => {
      if (!task["Resources"]) {
        out.push({ ...task, Resources: "Unassigned" });
      } else {
        const resources = task["Resources"].split(",");
        resources.forEach((r: string) => {
          out.push({
            ...task,
            Resources: resourceMap[r],
          });
        });
      }
    });

    return out;
  };

  const fetchTasks = async () => {
    try {
      const _tasks: any = await request.post("tasks/get", {
        id: currentProject["project_id"],
      });
      setTasks(processData(_tasks));
    } catch (error: any) {
      messageApi.error(error.message);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, [
    currentProject["project_id"],
    currentProject["schedule_start_date"],
    currentProject["schedule_end_date"],
  ]);

  const columnTemplate = (props: any) => {
    const columnIcons: any = {
      Planned: (
        <div
          className={styles.iconContainer}
          style={{ backgroundColor: "#0251cc" }}
        >
          <IconMenu2 size={16} />
        </div>
      ),
      "In Process": (
        <div
          className={styles.iconContainer}
          style={{ backgroundColor: "#EA9713" }}
        >
          <IconLoader size={16} />
        </div>
      ),
      "In Testing": (
        <div
          className={styles.iconContainer}
          style={{ backgroundColor: "#0251cc" }}
        >
          <IconEye size={16} />
        </div>
      ),
      Deployment: (
        <div
          className={styles.iconContainer}
          style={{ backgroundColor: "#8E4399" }}
        >
          <IconRocket size={16} />
        </div>
      ),
      Complete: (
        <div
          className={styles.iconContainer}
          style={{ backgroundColor: "#63BA3C" }}
        >
          <IconCheck size={16} />
        </div>
      ),
    };

    return (
      <div className={styles.column}>
        {columnIcons[props.headerText]}
        <div className="header-text">{props.headerText}</div>
      </div>
    );
  };

  const rowTemplate = (props: any) => {
    return <p className={styles.resource}>{props.textField}</p>;
  };

  const onOpen = (args: any) => {
    args.cancel = true;
  };

  return (
    <Space direction="vertical" size="large" className={styles.main}>
      {contextHolder}
      {tasks.length > 0 ? (
        <KanbanComponent
          keyField="Milestone"
          allowDragAndDrop={false}
          height="600px"
          dataSource={tasks}
          cardSettings={{ contentField: "TaskName", headerField: "TaskNumber" }}
          dialogOpen={onOpen}
          swimlaneSettings={{
            keyField: "Resources",
            template: rowTemplate,
          }}
        >
          <ColumnsDirective>
            {MILESTONES.map((r: string) => (
              <ColumnDirective
                key={r}
                headerText={r}
                allowToggle={true}
                keyField={r}
                template={columnTemplate}
                showItemCount={false}
              />
            ))}
          </ColumnsDirective>
        </KanbanComponent>
      ) : (
        <div>No Tasks</div>
      )}
    </Space>
  );
};

export { KanbanTab };
