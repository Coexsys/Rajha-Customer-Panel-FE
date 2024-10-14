import { useContext, useEffect, useState, useRef } from "react";
import { Space, message } from "antd";
import {
  GanttComponent,
  Inject,
  Selection,
  Toolbar,
  DayMarkers,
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

const BaselineTab = () => {
  const ganttRef = useRef<GanttComponent>(null);
  const { currentProject } = useContext(GlobalContext);
  const [tasks, setTasks] = useState<any[]>([]);
  const [messageApi, contextHolder] = message.useMessage();

  const fetchTasks = async () => {
    try {
      const _tasks: any = await request.post("tasks/get", {
        id: currentProject["project_id"],
      });
      setTasks(_tasks);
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
    baselineStartDate: "ActualStartDate",
    baselineEndDate: "ActualEndDate",
  };

  const toolbar = [
    "ExpandAll",
    "CollapseAll",
    "ZoomIn",
    "ZoomOut",
    "ZoomToFit",
    "ExcelExport",
    "CsvExport",
    "PdfExport",
  ];

  const timelineSettings: TimelineSettingsModel = {
    timelineUnitSize: 65,
    topTier: {
      unit: "None",
    },
    bottomTier: {
      unit: "Day",
      count: 1,
      format: "d",
    },
  };
  let dayWorkingTime = [{ from: 0, to: 24 }];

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
          dataSource={tasks}
          includeWeekend={true}
          highlightWeekends={true}
          renderBaseline={true}
          showColumnMenu={false}
          allowUnscheduledTasks={true}
          dateFormat="MM/dd/y"
          treeColumnIndex={1}
          allowSelection={true}
          toolbar={toolbar}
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
          gridLines="Both"
          splitterSettings={{ position: "50%" }}
          timelineSettings={timelineSettings}
          height="600px"
          dayWorkingTime={dayWorkingTime}
          toolbarClick={onClickToolbar}
          allowExcelExport={true}
          allowPdfExport={true}
        >
          <ColumnsDirective>
            <ColumnDirective
              field="TaskName"
              headerText="Task Name"
              width="250"
              clipMode="EllipsisWithTooltip"
            ></ColumnDirective>
            <ColumnDirective
              field="StartDate"
              headerText="Planned Start Date"
              textAlign="Right"
            ></ColumnDirective>
            <ColumnDirective
              field="EndDate"
              headerText="Planned End Date"
              textAlign="Right"
            ></ColumnDirective>
            <ColumnDirective
              field="ActualStartDate"
              headerText="Actual Start Date"
              format={{ type: "date", format: "MM/dd/y" }}
              textAlign="Right"
            ></ColumnDirective>
            <ColumnDirective
              field="ActualEndDate"
              headerText="Actual End Date"
              format={{ type: "date", format: "MM/dd/y" }}
              textAlign="Right"
            ></ColumnDirective>
          </ColumnsDirective>
          <Inject
            services={[Selection, Toolbar, DayMarkers, ExcelExport, PdfExport]}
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

export { BaselineTab };
