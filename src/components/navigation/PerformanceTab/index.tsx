import { useContext, useEffect, useState } from "react";
import { Space, Radio, Select, message } from "antd";
import { Bar } from "react-chartjs-2";
import * as Utils from "../../../utils/chartjs";
import { GlobalContext } from "../../../lib/context";
import request from "../../../utils/request";
import styles from "./styles.module.css";

const PerformanceTab = () => {
  const { currentProject } = useContext(GlobalContext);
  const [tasks, setTasks] = useState<any[]>([]);
  const [isPerformance, setIsPerformance] = useState<boolean>(false);
  const [selected, setSelected] = useState<any[]>([]);
  const [scheduleChartData, setScheduleChartData] = useState<any>({
    labels: [],
    datasets: [],
  });
  const [performanceChartData, setPerformanceChartData] = useState<any>({
    labels: [],
    datasets: [],
  });
  const [loading, setLoading] = useState<boolean>(false);
  const [messageApi, contextHolder] = message.useMessage();

  const fetchScheduleVariance = async (selected: any) => {
    const result: any = await request.post("tasks/schedule_variance", {
      id: currentProject["project_id"],
      tasks: selected,
    });
    setScheduleChartData({
      labels: result["labels"],
      datasets: [
        {
          label: "Earned Value",
          data: result["earned_values"],
          borderColor: Utils.CHART_COLORS.red,
          backgroundColor: Utils.transparentize(Utils.CHART_COLORS.red, 0.5),
        },
        {
          label: "Hours Charged",
          data: result["hours_charged"],
          borderColor: Utils.CHART_COLORS.blue,
          backgroundColor: Utils.transparentize(Utils.CHART_COLORS.blue, 0.5),
        },
        {
          label: "Schedule Variance",
          data: result["schedule_variance"],
          borderColor: Utils.CHART_COLORS.green,
          backgroundColor: Utils.transparentize(Utils.CHART_COLORS.green, 0.5),
        },
      ],
    });
  };

  const fetchTeamPerformance = async () => {
    const result: any = await request.post("tasks/team_performance", {
      id: currentProject["project_id"],
    });
    setPerformanceChartData({
      labels: result["labels"],
      datasets: [
        {
          label: "Total Duration",
          data: result["total_duration"],
          borderColor: Utils.CHART_COLORS.red,
          backgroundColor: Utils.transparentize(Utils.CHART_COLORS.red, 0.5),
        },
        {
          label: "Time Charged",
          data: result["time_charged"],
          borderColor: Utils.CHART_COLORS.blue,
          backgroundColor: Utils.transparentize(Utils.CHART_COLORS.blue, 0.5),
        },
        {
          label: "Tasks Assigned",
          data: result["tasks_assigned"],
          borderColor: Utils.CHART_COLORS.green,
          backgroundColor: Utils.transparentize(Utils.CHART_COLORS.green, 0.5),
        },
        {
          label: "Overall Progress",
          data: result["overall_progress"],
          borderColor: Utils.CHART_COLORS.orange,
          backgroundColor: Utils.transparentize(Utils.CHART_COLORS.orange, 0.5),
        },
        {
          label: "Performance Variance",
          data: result["performance_variance"],
          borderColor: Utils.CHART_COLORS.purple,
          backgroundColor: Utils.transparentize(Utils.CHART_COLORS.purple, 0.5),
        },
      ],
    });
  };

  const onChange = async (e: any) => {
    try {
      setLoading(true);
      setSelected(e);
      fetchScheduleVariance(e);
    } catch (error: any) {
      messageApi.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    (async function () {
      try {
        setLoading(true);
        if (isPerformance) {
          await fetchTeamPerformance();
        } else {
          const _tasks: any = await request.post("tasks/get", {
            id: currentProject["project_id"],
          });
          setTasks(_tasks);
          setSelected(_tasks.map((r: any) => r["TaskID"]));
          await fetchScheduleVariance(_tasks.map((r: any) => r["TaskID"]));
        }
      } catch (error: any) {
        messageApi.error(error.message);
      } finally {
        setLoading(false);
      }
    })();
  }, [isPerformance]);

  return (
    <Space direction="vertical" size="large" className={styles.main}>
      {contextHolder}
      <Radio.Group
        value={isPerformance}
        onChange={(e) => setIsPerformance(e.target.value)}
        buttonStyle="solid"
      >
        <Radio value={false}>Schedule Variance</Radio>
        <Radio value={true}>Team Performance</Radio>
      </Radio.Group>

      {!loading ? (
        isPerformance ? (
          <>
            <Bar
              data={performanceChartData}
              height={500}
              options={{
                maintainAspectRatio: false,
                responsive: true,
                indexAxis: "y",
                plugins: { legend: { position: "bottom" } },
                scales: {
                  x: { stacked: true },
                  y: { stacked: true },
                },
              }}
            />

            <table className={styles.table}>
              <thead>
                <tr>
                  <td className={styles.textLeft}>Resources</td>
                  <td>Total Duration</td>
                  <td>Time Charged</td>
                  <td>Tasks Assigned</td>
                  <td>Overall Progress</td>
                  <td>Performance Variance</td>
                </tr>
              </thead>
              <tbody>
                {performanceChartData["labels"].map(
                  (r: string, index: number) => (
                    <tr key={index}>
                      <td className={styles.textLeft}>{r}</td>
                      <td>
                        {performanceChartData["datasets"][0]["data"][index]}
                      </td>
                      <td>
                        {performanceChartData["datasets"][1]["data"][index]}
                      </td>
                      <td>
                        {performanceChartData["datasets"][2]["data"][index]}
                      </td>
                      <td>
                        {performanceChartData["datasets"][3]["data"][index]}
                      </td>
                      <td>
                        {performanceChartData["datasets"][4]["data"][index]}
                      </td>
                    </tr>
                  )
                )}
              </tbody>
            </table>
          </>
        ) : (
          <>
            <Select
              mode="multiple"
              value={selected}
              onChange={(e) => onChange(e)}
              className={styles.main}
              maxTagCount="responsive"
              disabled={loading}
            >
              {tasks.map((r: any) => (
                <Select.Option key={r["TaskID"]} value={r["TaskID"]}>
                  {r["TaskName"]}
                </Select.Option>
              ))}
            </Select>

            <Bar
              data={scheduleChartData}
              height={500}
              options={{
                maintainAspectRatio: false,
                responsive: true,
                plugins: { legend: { position: "bottom" } },
              }}
            />

            <table className={styles.table}>
              <thead>
                <tr>
                  <td className={styles.textLeft}>TaskName</td>
                  <td>Earned Value</td>
                  <td>Hours Charged</td>
                  <td>Schedule Variance</td>
                </tr>
              </thead>
              <tbody>
                {scheduleChartData["labels"].length === 0 && (
                  <tr>
                    <td colSpan={4} className={styles.textCenter}>
                      No records
                    </td>
                  </tr>
                )}
                {scheduleChartData["labels"].map((r: string, index: number) => (
                  <tr key={index}>
                    <td className={styles.textLeft}>{r}</td>
                    <td>{scheduleChartData["datasets"][0]["data"][index]}</td>
                    <td>{scheduleChartData["datasets"][1]["data"][index]}</td>
                    <td>{scheduleChartData["datasets"][2]["data"][index]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )
      ) : (
        <div>loading...</div>
      )}
    </Space>
  );
};

export { PerformanceTab };
