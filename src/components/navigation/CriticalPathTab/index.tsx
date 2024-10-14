import { useContext, useEffect, useState, useRef } from "react";
import { Space, message } from "antd";
import {
  GanttComponent,
  DayMarkers,
  Inject,
  Selection,
  ColumnsDirective,
  ColumnDirective,
  Toolbar,
  CriticalPath,
  ExcelExport,
  PdfExport,
} from "@syncfusion/ej2-react-gantt";
import type { ClickEventArgs } from "@syncfusion/ej2-navigations";
import { GlobalContext } from "../../../lib/context";
import request from "../../../utils/request";
import dayjs from "dayjs";
import styles from "./styles.module.css";

const CriticalPathTab = () => {
  const ganttRef = useRef<GanttComponent>(null);
  const { currentProject } = useContext(GlobalContext);
  const [messageApi, contextHolder] = message.useMessage();
  const [tasks, setTasks] = useState<any[]>([]);

  const processData = (tasks: any[]) => {
    const taskMap: any = {};

    tasks.forEach((task: any) => {
      task.subtasks = [];
      taskMap[task.TaskID] = task;
    });

    const out: any[] = [];

    tasks.forEach((task) => {
      if (task.ParentTaskId === 0) {
        out.push(task);
      } else {
        const parentTask = taskMap[task.ParentTaskId];
        if (parentTask) {
          parentTask.subtasks.push(task);
        }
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

  const taskFields: any = {
    id: "TaskID",
    name: "TaskName",
    startDate: "StartDate",
    endDate: "EndDate",
    duration: "Duration",
    progress: "Progress",
    dependency: "Predecessor",
    child: "subtasks",
  };
  const toolbar: any = [
    "ExpandAll",
    "CollapseAll",
    "CriticalPath",
    "ZoomIn",
    "ZoomOut",
    "ZoomToFit",
    "ExcelExport",
    "CsvExport",
    "PdfExport",
  ];

  const progressTemplate = (props: any) => {
    return props.taskData.Progress + "%";
  };

  const onClickToolbar = (args: ClickEventArgs) => {
    if (args.item.id?.endsWith("_excelexport")) {
      if (ganttRef.current) {
        ganttRef.current.excelExport();
      }
    } else if (args.item.id?.endsWith("_csvexport")) {
      if (ganttRef.current) {
        ganttRef.current!.csvExport();
      }
    } else if (args.item.id?.endsWith("_pdfexport")) {
      if (ganttRef.current) {
        ganttRef.current!.pdfExport({
          fitToWidthSettings: { isFitToWidth: true },
        });
      }
    }
  };

  return (
    <Space direction="vertical" size="large" className={styles.main}>
      {contextHolder}
      {dayjs(currentProject["schedule_start_date"], "MM/DD/YYYY").isValid() &&
      dayjs(currentProject["schedule_end_date"], "MM/DD/YYYY").isValid() ? (
        <GanttComponent
          ref={ganttRef}
          includeWeekend={true}
          highlightWeekends={true}
          dataSource={tasks}
          treeColumnIndex={1}
          allowSelection={true}
          showColumnMenu={false}
          allowUnscheduledTasks={true}
          taskFields={taskFields}
          labelSettings={{ leftLabel: "TaskName" }}
          height="600px"
          gridLines="Both"
          projectStartDate={dayjs(
            currentProject["schedule_start_date"],
            "MM/DD/YYYY"
          )
            .subtract(7, "day")
            .format("MM/DD/YYYY")}
          projectEndDate={dayjs(
            currentProject["schedule_end_date"],
            "MM/DD/YYYY"
          )
            .add(1, "day")
            .format("MM/DD/YYYY")}
          splitterSettings={{ position: "50%" }}
          enableCriticalPath={true}
          loadingIndicator={{ indicatorType: "Shimmer" }}
          toolbarClick={onClickToolbar}
          toolbar={toolbar}
          allowExcelExport={true}
          allowPdfExport={true}
        >
          <ColumnsDirective>
            <ColumnDirective
              field="TaskID"
              width="70"
              textAlign="Right"
            ></ColumnDirective>
            <ColumnDirective
              field="TaskName"
              headerText="Job Name"
              width="250"
              clipMode="EllipsisWithTooltip"
            ></ColumnDirective>
            <ColumnDirective
              field="StartDate"
              textAlign="Right"
            ></ColumnDirective>
            <ColumnDirective
              field="EndDate"
              textAlign="Right"
            ></ColumnDirective>
            <ColumnDirective
              field="Duration"
              textAlign="Right"
            ></ColumnDirective>
            <ColumnDirective
              field="Progress"
              textAlign="Right"
              template={progressTemplate}
            ></ColumnDirective>
            <ColumnDirective field="Predecessor"></ColumnDirective>
          </ColumnsDirective>
          <Inject
            services={[
              Selection,
              Toolbar,
              CriticalPath,
              DayMarkers,
              ExcelExport,
              PdfExport,
            ]}
          />
        </GanttComponent>
      ) : (
        <div>
          Please select&nbsp;
          <span className={styles.heading}>Schedule Start Date</span> and&nbsp;
          <span className={styles.heading}>Schedule End Date</span>
        </div>
      )}
    </Space>
  );
};

export { CriticalPathTab };
