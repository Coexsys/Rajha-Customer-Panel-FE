// Raji issue 3 hoursleft hide #281
import { useEffect, useState, useContext, useRef } from "react";
import { message } from "antd";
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
import { Select, Overlay } from "../../common";
import type { ClickEventArgs } from "@syncfusion/ej2-navigations";
import { GlobalContext } from "../../../lib/context";
import request from "../../../lib/request";
import dayjs from "dayjs";

const ResourceViewTab = () => {
  const ganttRef = useRef<GanttComponent>(null);
  const { currentProject, owners } = useContext(GlobalContext);
  const [loading, setLoading] = useState<boolean>(true);
  const [visibleAllocation, setVisibleAllocation] = useState<boolean>(true);

  const processData = (tasks: any[]) => {
    const taskMap: any = {};
    tasks.sort((a: any, b: any) => a.TaskIndex - b.TaskIndex);

    tasks.forEach((task: any) => {
      task.subtasks = [];

      // Calculate HoursLeft
      if (!task.StartDate || !task.EndDate) {
        task.HoursLeft = null;
      } else {
        const startDate = dayjs(task.StartDate, "YYYY-MM-DD");
        const endDate = dayjs(task.EndDate, "YYYY-MM-DD");
        const duration = endDate.diff(startDate, "day") + 1;
        const hoursLeft = 8 * duration * (1 - task.Progress / 100);
        task.HoursLeft = hoursLeft.toFixed(2);
      }
      task.HoursCharged = 0;

      // Convert dates
      task.StartDate = task.StartDate ? new Date(task.StartDate) : null;
      task.EndDate = task.EndDate ? new Date(task.EndDate) : null;

      // Parse resources
      task.resources = task.Resources
        ? task.Resources.split(",").filter((r: string) => r !== "").map((r: string) => parseInt(r))
        : [];

      taskMap[task.TaskID] = task;
    });

    const out: any[] = [];
    const serialize = (tasks: any[]) => {
      tasks.forEach((task) => {
        if (task.ParentTaskId === 0 || !task.ParentTaskId) {
          out.push(task);
        } else {
          const parentTask = taskMap[task.ParentTaskId];
          if (parentTask) {
            parentTask.subtasks.push(task);
          } else {
            out.push(task);
          }
        }
      });
    };
    serialize(tasks);

    return out.map((r: any, index: number) => ({
      TaskID: r.TaskID,
      TaskName: r.TaskName,
      TaskNumber: r.TaskNumber,
      TaskIndex: index,
      ActualStartDate: r.ActualStartDate,
      ActualEndDate: r.ActualEndDate,
      StartDate: r.StartDate,
      EndDate: r.EndDate,
      Milestone: r.Milestone,
      ParentTaskId: r.ParentTaskId,
      Predecessor: r.Predecessor,
      Progress: r.Progress,
      // Keep as array of objects
      resources: r.Resources
        .split(",")
        .filter((res: string) => res !== "")
        .map((id: string) => {
          const owner = owners.find((o: any) => o.id === parseInt(id));
          return owner ? owner : { id: parseInt(id), name: `User-${id}` };
        }),
      New: r.New || false,
      NewParent: r.NewParent || false,
    }));
  };

  const fetchTasks = async () => {
    if (!currentProject["project_id"]) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const result: any = await request.post("tasks/get", {
        id: currentProject["project_id"],
      });
      ganttRef.current?.updateDataSource(processData(result["tasks"]), {});
    } catch (error: any) {
      message.error(error.message || "Something went wrong");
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
    if (e.target.value == "Grid") {
      ganttRef.current?.setSplitterPosition("100%", "position");
    } else if (e.target.value == "Chart") {
      ganttRef.current?.setSplitterPosition("0%", "position");
    } else {
      ganttRef.current?.setSplitterPosition("50%", "position");
    }
  };

  const taskFields = {
    id: "TaskID",
    name: "TaskName",
    startDate: "StartDate",
    endDate: "EndDate",
    duration: "Duration",
    resourceInfo: "resources",
    progress: "Progress",
    dependency: "Predecessor",
    child: "subtasks",
    showTaskId: true,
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
    {
      id: "viewmode",
      template: () => (
        <Select width={100} height={28} className="mb-1" onChange={onViewModeChange}>
          <option value="Default">Default</option>
          <option value="Grid">Grid</option>
          <option value="Chart">Chart</option>
        </Select>
      ),
    },
  ];

  const timelineSettings: TimelineSettingsModel = {
    topTier: { unit: "Week", format: "y-MM-dd" },
    bottomTier: { unit: "Day" },
  };

  const resourcesTemplate = (props: any) => {
    if (!props.taskData.resources || !Array.isArray(props.taskData.resources)) return null;
    return (
      <div className="resources-container">
        {props.taskData.resources.map((r: any) => (
          <div key={r.id} className="resource">        
             &nbsp;&nbsp;&nbsp;{r.name}&nbsp;&nbsp;&nbsp;
          </div>
        ))}
      </div>
    );
  };
  const hoursChargedTemplate = (props: any) =>
    props.taskData.HoursCharged != null ? props.taskData.HoursCharged + " hours" : null;

  const hoursLeftTemplate = (props: any) =>
    props.taskData.HoursLeft != null ? props.taskData.HoursLeft + " hours" : null;

  const milestoneTemplate = (props: any) =>
    props.taskData.Milestone ? <div className="tag">{props.taskData.Milestone}</div> : null;

  const onClickToolbar = (args: ClickEventArgs) => {
    if (args.item.id === "showhidebar") {
      setVisibleAllocation((prev) => !prev);
    } else if (args.item.id?.endsWith("_excelexport")) {
      ganttRef.current?.excelExport();
    } else if (args.item.id?.endsWith("_csvexport")) {
      ganttRef.current?.csvExport();
    } else if (args.item.id?.endsWith("_pdfexport")) {
      ganttRef.current?.pdfExport({ fitToWidthSettings: { isFitToWidth: true } });
    }
  };

  return (
    <div className="relative h-full">
      <GanttComponent
        ref={ganttRef}
        includeWeekend={true}
        highlightWeekends={true}
        dataSource={[]}
        dateFormat="y-MM-dd"
        treeColumnIndex={1}
        viewType="ResourceView"
        allowSelection={true}
        allowResizing={true}
        showColumnMenu={false}
        allowUnscheduledTasks={true}
        taskFields={taskFields}
        timelineSettings={timelineSettings}
        timezone="UTC"
        splitterSettings={{ position: "50%" }}
        height="100%"
        gridLines="Both"
        toolbar={toolbar}
        labelSettings={{ leftLabel: "TaskName", rightLabel: "Progress" }}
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
          <ColumnDirective field="TaskID" headerText="Task ID" width="70" textAlign="Right" />
          <ColumnDirective
            field="TaskName"
            headerText="Task Name"
            width="300"
            clipMode="EllipsisWithTooltip"
          />
          <ColumnDirective field="StartDate" visible={false} />
          <ColumnDirective field="EndDate" visible={false} />
          <ColumnDirective field="Progress" visible={false} />
          <ColumnDirective
            field="resources"
            headerText="Resources"
            width={300}
            template={resourcesTemplate}
            clipMode="EllipsisWithTooltip"
          />
          <ColumnDirective
            field="HoursCharged"
            headerText="Hours Charged"
            template={hoursChargedTemplate}
            textAlign="Right"
          />
          <ColumnDirective field="Duration" textAlign="Right" />
          <ColumnDirective
            field="Milestone"
            headerText="Milestone"
            editType="dropdownedit"
            width="120"
            template={milestoneTemplate}
          />
        </ColumnsDirective>
        <Inject services={[Selection, DayMarkers, Toolbar, Resize, ExcelExport, PdfExport]} />
      </GanttComponent>

      <Overlay visible={loading} border={true}>
        Loading...
      </Overlay>
    </div>
  );
};

export { ResourceViewTab };
