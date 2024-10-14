import { useState, useContext } from "react";
import {
  Modal,
  Button,
  Popover,
  Input,
  DatePicker,
  Flex,
  Select,
  Space,
  Tabs,
  message,
} from "antd";
import type { TabsProps } from "antd";
import {
  MainTab,
  ResourceAllocationTab,
  ResourceViewTab,
  KanbanTab,
  TaskTimelineTab,
  BaselineTab,
  CriticalPathTab,
  PerformanceTab,
} from "../../components/navigation";
import { Comment } from "../../layouts";
import { IconButton } from "../../components/common";
import { GlobalContext } from "../../lib/context";
import { IconExclamationCircleFilled } from "@tabler/icons-react";
import request from "../../utils/request";
import dayjs from "dayjs";
import styles from "./styles.module.css";

const { confirm } = Modal;

const Navigation = () => {
  const { currentProject, setCurrentProject, projects, setProjects, owners } =
    useContext(GlobalContext);
  const [messageApi, contextHolder] = message.useMessage();

  // Create Project
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [name, setName] = useState<string>("");
  const [owner, setOwner] = useState<number>(0);
  const [createLoading, setCreateLoading] = useState<boolean>(false);

  // Edit Project
  const [setting, setSetting] = useState<any>({
    id: currentProject["project_id"],
    fromDate: currentProject["schedule_start_date"],
    toDate: currentProject["schedule_end_date"],
    owner: currentProject["project_owner"],
  });
  const [changed, setChanged] = useState<boolean>(false);
  const [saveLoading, setSaveLoading] = useState<boolean>(false);

  // Close Project
  const [closeLoading, setCloseLoading] = useState<boolean>(false);

  const items: TabsProps["items"] = [
    {
      key: "1",
      label: "Main",
      children: <MainTab />,
    },
    {
      key: "2",
      label: "Resource Allocation",
      children: <ResourceAllocationTab />,
    },
    {
      key: "3",
      label: "Resource View",
      children: <ResourceViewTab />,
    },
    {
      key: "4",
      label: "Kanban",
      children: <KanbanTab />,
    },
    {
      key: "5",
      label: "TaskTimeline",
      children: <TaskTimelineTab />,
    },
    {
      key: "6",
      label: "Baseline",
      children: <BaselineTab />,
    },
    {
      key: "7",
      label: "Critical Path",
      children: <CriticalPathTab />,
    },
    {
      key: "8",
      label: "Performance",
      children: <PerformanceTab />,
    },
  ];

  const onChangeProject = (value: number) => {
    const proj = projects.filter((r) => r["project_id"] === value);

    if (proj.length === 0) {
      setCurrentProject(projects[0]);
      setSetting({
        id: projects[0]["project_id"],
        fromDate: projects[0]["schedule_start_date"],
        toDate: projects[0]["schedule_end_date"],
        owner: projects[0]["project_owner"],
      });
    } else {
      setCurrentProject(proj[0]);
      setSetting({
        id: proj[0]["project_id"],
        fromDate: proj[0]["schedule_start_date"],
        toDate: proj[0]["schedule_end_date"],
        owner: proj[0]["project_owner"],
      });
    }
  };

  const onChangeStartDate = (_: any, dateString: string | string[]) => {
    if (typeof dateString === "string") {
      setSetting((prev: any) => ({ ...prev, fromDate: dateString }));
    } else if (dateString[0] && typeof dateString[0] === "string") {
      setSetting((prev: any) => ({ ...prev, fromDate: dateString[0] }));
    } else {
      setSetting((prev: any) => ({ ...prev, fromDate: null }));
    }

    setChanged(true);
  };

  const onChangeEndDate = (_: any, dateString: string | string[]) => {
    if (typeof dateString === "string") {
      setSetting((prev: any) => ({ ...prev, toDate: dateString }));
    } else if (dateString[0] && typeof dateString[0] === "string") {
      setSetting((prev: any) => ({ ...prev, toDate: dateString[0] }));
    } else {
      setSetting((prev: any) => ({ ...prev, toDate: null }));
    }

    setChanged(true);
  };

  const onChangeOwner = (value: number) => {
    setSetting((prev: any) => ({ ...prev, owner: value }));
    setChanged(true);
  };

  const onCreate = async () => {
    if (name.trim() === "") {
      messageApi.error("Input the Project Name");
      return;
    }

    try {
      setCreateLoading(true);
      const _projects: any = await request.post("projects/create", {
        name,
        owner,
      });
      setProjects(_projects);
      const createdProject = _projects[_projects.length - 1];
      setCurrentProject(createdProject);
      setSetting({
        id: createdProject["project_id"],
        fromDate: createdProject["schedule_start_date"],
        toDate: createdProject["schedule_end_date"],
        owner: createdProject["project_owner"],
      });
      setChanged(false);
      setIsOpen(false);
    } catch (error: any) {
      messageApi.error(error.message);
    } finally {
      setCreateLoading(false);
    }
  };

  const onSave = async () => {
    if (!changed) return;
    if (currentProject["project_status"] === "Closed") return;

    try {
      setSaveLoading(true);
      const _projects: any = await request.post("projects/update", setting);
      setProjects(_projects);
      setChanged(false);
      setCurrentProject((prev: any) => ({
        ...prev,
        schedule_start_date: setting.fromDate,
        schedule_end_date: setting.toDate,
        project_owner: setting.owner,
      }));
      messageApi.success("Success");
    } catch (error: any) {
      messageApi.error(error.message);
    } finally {
      setSaveLoading(false);
    }
  };

  const onClose = () => {
    confirm({
      title: "Close Project",
      icon: <IconExclamationCircleFilled color="#faad14" />,
      content: "Closing the Project can not be undone, continue?",
      onOk: async function () {
        try {
          setCloseLoading(true);
          const _projects: any = await request.post("projects/close", {
            id: currentProject["project_id"],
          });
          setProjects(_projects);
          setCurrentProject((prev: any) => ({
            ...prev,
            project_status: "Closed",
          }));
          messageApi.success("Success");
        } catch (error: any) {
          messageApi.error(error.message);
        } finally {
          setCloseLoading(false);
        }
      },
    });
  };

  const createProjectContent = (
    <Space direction="vertical" size="small" className={styles.createContainer}>
      <Space direction="vertical" size={2} className={styles.main}>
        <p className={styles.leading}>Project Name</p>
        <Input
          value={name}
          onChange={(e) => setName(e.target.value)}
          readOnly={createLoading}
        />
      </Space>

      <Space direction="vertical" size={2} className={styles.main}>
        <p className={styles.leading}>Project Owner</p>
        <Select value={owner} onChange={setOwner} className={styles.main}>
          <Select.Option key={0} value={0}>
            No Owner
          </Select.Option>
          {owners.map((r: any) => (
            <Select.Option key={r["id"]} value={r["id"]}>
              {r["name"]}
            </Select.Option>
          ))}
        </Select>
      </Space>

      <Button
        type="primary"
        loading={createLoading}
        onClick={onCreate}
        className={styles.createButton}
      >
        Create
      </Button>
    </Space>
  );

  return (
    <Space direction="vertical" size="small" className={styles.main}>
      {contextHolder}
      <Space direction="vertical" size="middle" className={styles.main}>
        <Flex align="center" gap={32}>
          <Flex align="center" gap={8}>
            <p className={styles.heading}>Project:</p>
            <div className={styles.project}>
              <Select
                value={currentProject["project_id"]}
                onChange={onChangeProject}
                style={{ width: 200 }}
              >
                {projects.map((project: any) => (
                  <Select.Option
                    key={project.project_id}
                    value={project.project_id}
                  >
                    {project.project_name}
                  </Select.Option>
                ))}
              </Select>
              <div className={styles.helper}>
                {currentProject["project_status"]}
              </div>
            </div>
            <Popover
              content={createProjectContent}
              title="Create Project"
              trigger="click"
              open={isOpen}
              onOpenChange={setIsOpen}
            >
              <IconButton tooltip="New Project">
                <img
                  src="/icons/icon-new_project.svg"
                  alt="New Project"
                  width="20"
                />
              </IconButton>
            </Popover>
          </Flex>

          {/* <Flex align="center">
          <IconButton
              href={`${process.env.REACT_APP_BASE_URL || ""}/stakeholders`}
              tooltip="Stakeholders"
            >
              <img
                src="/icons/icon-stakeholders.svg"
                alt="Stakeholders"
                width="20"
              />
            </IconButton>
          <IconButton
              href={`${process.env.REACT_APP_BASE_URL || ""}/risk_management`}
              tooltip="Risks Management"
            >
              <img
                src="/icons/icon-risks.svg"
                alt="Risks Management"
                width="20"
              />
            </IconButton>
          <IconButton
              href={`${process.env.REACT_APP_BASE_URL || ""}/time_tracking`}
              tooltip="Time Tracking"
            >
              <img
                src="/icons/icon-time_tracking.svg"
                alt="Time Tracking"
                width="20"
              />
            </IconButton>
          <IconButton
              href={`${process.env.REACT_APP_BASE_URL || ""}/change_management`}
              tooltip="Change Management"
            >
              <img
                src="/icons/icon-change.svg"
                alt="Change Management"
                width="20"
              />
            </IconButton>
          <IconButton
              href={`${process.env.REACT_APP_BASE_URL || ""}/issues`}
              tooltip="Issues"
            >
              <img src="/icons/icon-issue.svg" alt="Issues" width="20" />
            </IconButton>
          <IconButton
              href={`${process.env.REACT_APP_BASE_URL || ""}/ccb`}
              tooltip="Change Control Board"
            >
              <img
                src="/icons/icon-ccb.svg"
                alt="Change Control Board"
                width="20"
              />
            </IconButton>
          </Flex> */}
        </Flex>

        <Flex gap={16}>
          <Space direction="vertical" size={4}>
            <p className={styles.leading}>Schedule Start</p>
            <DatePicker
              value={
                dayjs(setting["fromDate"], "MM/DD/YYYY").isValid()
                  ? dayjs(setting["fromDate"], "MM/DD/YYYY")
                  : null
              }
              onChange={onChangeStartDate}
              disabled={currentProject["project_status"] === "Closed"}
              format={["MM/DD/YYYY"]}
            />
          </Space>
          <Space direction="vertical" size={4}>
            <p className={styles.leading}>Schedule End</p>
            <DatePicker
              value={
                dayjs(setting["toDate"], "MM/DD/YYYY").isValid()
                  ? dayjs(setting["toDate"], "MM/DD/YYYY")
                  : null
              }
              onChange={onChangeEndDate}
              disabled={currentProject["project_status"] === "Closed"}
              format={["MM/DD/YYYY"]}
            />
          </Space>
          <Space direction="vertical" size={4}>
            <p className={styles.leading}>Project Owner</p>
            <Select
              value={setting["owner"]}
              onChange={onChangeOwner}
              disabled={currentProject["project_status"] === "Closed"}
              style={{ width: 150 }}
            >
              <Select.Option value={0}>No Owner</Select.Option>
              {owners.map((owner: any) => (
                <Select.Option key={owner.id} value={owner.id}>
                  {owner.name}
                </Select.Option>
              ))}
            </Select>
          </Space>
          <Space direction="vertical" size={4}>
            <p className={styles.heading}>&nbsp;</p>
            {changed && (
              <Button type="primary" onClick={onSave} loading={saveLoading}>
                Save
              </Button>
            )}
          </Space>
          {currentProject["project_status"] === "Open" && (
            <Space direction="vertical" size={4} style={{ flex: "1 1 auto" }}>
              <p className={styles.heading}>&nbsp;</p>
              <Flex justify="end">
                <Button
                  danger
                  type="primary"
                  loading={closeLoading}
                  onClick={onClose}
                >
                  Close Project
                </Button>
              </Flex>
            </Space>
          )}
        </Flex>

        <Flex align="center" gap={4}>
          {/* <IconButton
            href={`${process.env.REACT_APP_BASE_URL || ""}/project_summary`}
            tooltip="Project Summary"
          >
            <img
              src="/icons/icon-project_summary.svg"
              alt="Project Summary"
              width="20"
            />
          </IconButton>
          <IconButton
            href={`${process.env.REACT_APP_BASE_URL || ""}/project_contacts`}
            tooltip="Project Contacts"
          >
            <img
              src="/icons/icon-project_contacts.svg"
              alt="Project Contacts"
              width="20"
            />
          </IconButton>
          <IconButton
            href={`${process.env.REACT_APP_BASE_URL || ""}/share_project`}
            tooltip="Share Project"
          >
            <img
              src="/icons/icon-share_project.svg"
              alt="Share Project"
              width="20"
            />
          </IconButton> */}
          <IconButton
            href={`${process.env.REACT_APP_BASE_URL || ""}/collaboration`}
            tooltip="Collaboration"
          >
            <img
              src="/icons/icon-team_collaboration.svg"
              alt="Collaboration"
              width="20"
            />
          </IconButton>
          <IconButton
            href={`${process.env.REACT_APP_BASE_URL || ""}/requirements/create`}
            tooltip="Scope/Requirements"
          >
            <img src="/icons/icon-scope.svg" alt="Requirements" width="20" />
          </IconButton>
          <IconButton
            href={`${process.env.REACT_APP_BASE_URL || ""}/assumptions/create`}
            tooltip="Assumptions"
          >
            <img
              src="/icons/icon-assumptions.svg"
              alt="Assumptions"
              width="20"
            />
          </IconButton>
          <IconButton
            href={`${process.env.REACT_APP_BASE_URL || ""}/project_documents`}
            tooltip="Project Documents"
          >
            <img
              src="/icons/icon-documents.svg"
              alt="Project Documents"
              width="20"
            />
          </IconButton>
        </Flex>
      </Space>

      <Tabs defaultActiveKey="1" items={items} tabPosition="top" />

      <Comment />
    </Space>
  );
};

export default Navigation;
