import { useContext, useEffect, useState, useRef } from "react";
import { message } from "antd";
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
import { Select } from "../../common";
import type { ClickEventArgs } from "@syncfusion/ej2-navigations";
import { GlobalContext } from "../../../lib/context";
import request from "../../../lib/request";
import dayjs from "dayjs";

const CriticalPathTab = () => {
  const ganttRef = useRef<GanttComponent>(null);
  const { currentProject } = useContext(GlobalContext);
  const [tasks, setTasks] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const processData = (tasks: any[]) => {
    const taskMap: any = {};

    tasks.sort((a: any, b: any) => a.TaskIndex - b.TaskIndex);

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
    if (!currentProject["project_id"]) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const _tasks: any = await request.post("tasks/get", {
        id: currentProject["project_id"],
      });
      setTasks(processData(_tasks));
    } catch (error: any) {
      message.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, [
    currentProject["project_id"],
    currentProject["schedule_start_date"],
    currentProject["schedule_end_date"],
  ]);

  const onViewModeChange = (e: any) => {
    if (ganttRef.current) {
      if (e.target.value == "Grid") {
        ganttRef.current.setSplitterPosition("100%", "position");
      } else if (e.target.value == "Chart") {
        ganttRef.current.setSplitterPosition("0%", "position");
      } else {
        ganttRef.current.setSplitterPosition("50%", "position");
      }
    }
  };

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
    {
      id: "viewmode",
      template: () => (
        <Select
          width={100}
          height={28}
          className="mb-1"
          onChange={onViewModeChange}
        >
          <option value="Default">Default</option>
          <option value="Grid">Grid</option>
          <option value="Chart">Chart</option>
        </Select>
      ),
    },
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

  if (loading) {
    return (
      <div className="d-grid-center bg-white p-4 border h-full">Loading...</div>
    );
  }

  if (
    !dayjs(currentProject["schedule_start_date"], "YYYY-MM-DD").isValid() ||
    !dayjs(currentProject["schedule_end_date"], "YYYY-MM-DD").isValid()
  ) {
    return (
      <div className="bg-white p-4 border h-full">
        Please select&nbsp;
        <span className="text-info heading">Schedule Start Date</span> and&nbsp;
        <span className="text-info heading">Schedule End Date</span>
      </div>
    );
  }

  return (
    <GanttComponent
      ref={ganttRef}
      includeWeekend={true}
      highlightWeekends={true}
      dataSource={tasks}
      dateFormat="y-MM-dd"
      treeColumnIndex={1}
      allowSelection={true}
      showColumnMenu={false}
      allowUnscheduledTasks={true}
      taskFields={taskFields}
      labelSettings={{ leftLabel: "TaskName" }}
      height="100%"
      gridLines="Both"
      projectStartDate={dayjs(
        currentProject["schedule_start_date"],
        "YYYY-MM-DD"
      )
        .subtract(7, "day")
        .format("YYYY-MM-DD")}
      projectEndDate={dayjs(currentProject["schedule_end_date"], "YYYY-MM-DD")
        .add(1, "day")
        .format("YYYY-MM-DD")}
      splitterSettings={{ position: "50%" }}
      enableCriticalPath={true}
      loadingIndicator={{ indicatorType: "Shimmer" }}
      toolbarClick={onClickToolbar}
      toolbar={toolbar}
      allowExcelExport={true}
      allowPdfExport={true}
    >
      <ColumnsDirective>
        <ColumnDirective field="TaskID" width="70"></ColumnDirective>
        <ColumnDirective
          field="TaskName"
          headerText="Job Name"
          width="250"
          clipMode="EllipsisWithTooltip"
        ></ColumnDirective>
        <ColumnDirective field="StartDate" textAlign="Right"></ColumnDirective>
        <ColumnDirective field="EndDate" textAlign="Right"></ColumnDirective>
        <ColumnDirective field="Duration" textAlign="Right"></ColumnDirective>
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
  );
};

export { CriticalPathTab };
