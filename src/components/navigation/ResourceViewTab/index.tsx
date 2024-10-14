import { useEffect, useState, useContext, useRef } from "react";
import { Space, message } from "antd";
import {
  GanttComponent,
  DayMarkers,
  Inject,
  Selection,
  Toolbar,
  Resize,
  ColumnsDirective,
  ColumnDirective,
  ExcelExport,
  PdfExport,
} from "@syncfusion/ej2-react-gantt";
import type { TimelineSettingsModel } from "@syncfusion/ej2-react-gantt";
import type { ClickEventArgs } from "@syncfusion/ej2-navigations";
import { GlobalContext } from "../../../lib/context";
import request from "../../../utils/request";
import dayjs from "dayjs";
import styles from "./styles.module.css";

const ResourceViewTab = () => {
  const ganttRef = useRef<GanttComponent>(null);
  const { currentProject, owners } = useContext(GlobalContext);
  const [messageApi, contextHolder] = message.useMessage();
  const [tasks, setTasks] = useState<any[]>([]);
  const [visibleAllocation, setVisibleAllocation] = useState<boolean>(true);

  const processData = (tasks: any[]) => {
    const taskMap: any = {};

    tasks.forEach((task: any) => {
      task.subtasks = [];

      // Set HoursCharged and HoursLeft
      if (!task.StartDate || !task.EndDate) {
        task.HoursLeft = null;
      } else {
        const startDate = dayjs(task.StartDate, "MM/DD/YYYY");
        const endDate = dayjs(task.EndDate, "MM/DD/YYYY");
        const duration = endDate.diff(startDate, "day") + 1;
        const hoursLeft = 8 * duration * (1 - task.Progress / 100);
        task.HoursLeft = hoursLeft.toFixed(2);
      }
      task.HoursCharged = 0;

      // Set Resources
      task.resources = task.Resources.split(",")
        .filter((r: string) => r !== "")
        .map((r: string) => parseInt(r));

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
      const result: any = await request.post("tasks/get", {
        id: currentProject["project_id"],
      });
      const nested = processData(result);
      setTasks(nested);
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

  const taskFields = {
    id: "TaskID",
    name: "TaskName",
    startDate: "StartDate",
    endDate: "EndDate",
    duration: "Duration",
    hoursCharged: "HoursCharged",
    hoursLeft: "HoursLeft",
    resourceInfo: "resources",
    progress: "Progress",
    dependency: "Predecessor",
    child: "subtasks",
  };
  const resourceFields = {
    id: "id",
    name: "name",
  };

  const toolbar = [
    "ExpandAll",
    "CollapseAll",
    {
      text: "Show/Hide Overallocation",
      tooltipText: "Show/Hide Overallocation",
      id: "showhidebar",
    },
    "ZoomIn",
    "ZoomOut",
    "ZoomToFit",
    "ExcelExport",
    "CsvExport",
    "PdfExport",
  ];
  const timelineSettings: TimelineSettingsModel = {
    topTier: {
      unit: "Week",
      format: "MMM dd, y",
    },
    bottomTier: { unit: "Day" },
  };

  const resourcesTemplate = (props: any) => {
    if (props.taskData.resources && props.taskData.resources.length > 0) {
      return props.taskData.resources.map((r: any) => (
        <div key={r["id"]} className={styles.resource}>
          &nbsp;&nbsp;&nbsp;{r["name"]}&nbsp;&nbsp;&nbsp;
        </div>
      ));
    }

    return null;
  };

  const hoursChargedTemplate = (props: any) => {
    if (
      props.taskData.HoursCharged === null ||
      props.taskData.HoursCharged === undefined
    ) {
      return null;
    } else {
      return props.taskData.HoursCharged + " hours";
    }
  };

  const hoursLeftTemplate = (props: any) => {
    if (
      props.taskData.HoursLeft === null ||
      props.taskData.HoursLeft === undefined
    ) {
      return null;
    } else {
      return props.taskData.HoursLeft + " hours";
    }
  };

  const milestoneTemplate = (props: any) => {
    if (props.taskData.Milestone) {
      return <div className={styles.tag}>{props.taskData.Milestone}</div>;
    } else {
      return null;
    }
  };

  const onClickToolbar = (args: ClickEventArgs) => {
    if (args.item.id === "showhidebar") {
      setVisibleAllocation((prev) => !prev);
    } else if (args.item.id?.endsWith("_excelexport")) {
      ganttRef.current!.excelExport();
    } else if (args.item.id?.endsWith("_csvexport")) {
      ganttRef.current!.csvExport();
    } else if (args.item.id?.endsWith("_pdfexport")) {
      ganttRef.current!.pdfExport({
        fitToWidthSettings: { isFitToWidth: true },
      });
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
          dateFormat="MMM dd, y"
          treeColumnIndex={1}
          viewType="ResourceView"
          allowSelection={true}
          allowResizing={true}
          showColumnMenu={false}
          allowUnscheduledTasks={true}
          projectStartDate={dayjs(
            currentProject["schedule_start_date"],
            "MM/DD/YYYY"
          )
            .subtract(1, "day")
            .format("MM/DD/YYYY")}
          projectEndDate={dayjs(
            currentProject["schedule_end_date"],
            "MM/DD/YYYY"
          )
            .add(1, "day")
            .format("MM/DD/YYYY")}
          taskFields={taskFields}
          timelineSettings={timelineSettings}
          splitterSettings={{ position: "50%" }}
          height="600px"
          gridLines="Both"
          toolbar={toolbar}
          labelSettings={{ taskLabel: "Progress" }}
          loadingIndicator={{ indicatorType: "Shimmer" }}
          toolbarClick={onClickToolbar}
          showOverAllocation={visibleAllocation}
          resourceFields={resourceFields}
          resources={owners}
          workUnit="Hour"
          allowExcelExport={true}
          allowPdfExport={true}
        >
          <ColumnsDirective>
            <ColumnDirective
              field="TaskID"
              width="50"
              visible={false}
            ></ColumnDirective>
            <ColumnDirective
              field="TaskName"
              headerText="Task Name"
              width="300"
              clipMode="EllipsisWithTooltip"
            ></ColumnDirective>
            <ColumnDirective
              field="StartDate"
              visible={false}
            ></ColumnDirective>
            <ColumnDirective field="EndDate" visible={false}></ColumnDirective>
            <ColumnDirective field="Progress" visible={false}></ColumnDirective>
            <ColumnDirective
              field="resources"
              headerText="Resources"
              width={300}
              template={resourcesTemplate}
              clipMode="EllipsisWithTooltip"
            ></ColumnDirective>
            <ColumnDirective
              field="HoursCharged"
              headerText="HoursCharged"
              template={hoursChargedTemplate}
              textAlign="Right"
            ></ColumnDirective>
            <ColumnDirective
              field="Duration"
              textAlign="Right"
            ></ColumnDirective>
            <ColumnDirective
              field="HoursLeft"
              headerText="HoursLeft"
              template={hoursLeftTemplate}
              textAlign="Right"
            ></ColumnDirective>
            <ColumnDirective
              field="Milestone"
              headerText="Milestone"
              editType="dropdownedit"
              width="120"
              template={milestoneTemplate}
            ></ColumnDirective>
          </ColumnsDirective>
          <Inject
            services={[
              Selection,
              DayMarkers,
              Toolbar,
              Resize,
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

export { ResourceViewTab };
