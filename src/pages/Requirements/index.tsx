import { useState } from "react";
import { Tabs, Flex, Select, Space } from "antd";
import type { TabsProps } from "antd";
import {
  DraftRequirementTab,
  ExistingRequirementsTab,
} from "../../components/requirements";
import { useContext } from "react";
import { GlobalContext } from "../../lib/context";
import styles from "./styles.module.css";

const Requirements = () => {
  const { currentProject, setCurrentProject, projects } =
    useContext(GlobalContext);
  const [activeKey, setActiveKey] = useState<string>("1");
  const [update, setUpdate] = useState<boolean>(false);

  const toggle = () => {
    if (activeKey === "1") {
      setActiveKey("2");
      setUpdate((prev) => !prev);
    } else {
      setActiveKey("1");
    }
  };

  const items: TabsProps["items"] = [
    {
      key: "1",
      label: "Draft Requirement",
      children: <DraftRequirementTab toggle={toggle} />,
    },
    {
      key: "2",
      label: "Existing Requirements",
      children: <ExistingRequirementsTab update={update} toggle={toggle} />,
    },
  ];

  const onChangeProject = (value: number) => {
    const proj = projects.filter((r) => r["project_id"] === value);

    if (proj.length === 0) {
      setCurrentProject(projects[0]);
    } else {
      setCurrentProject(proj[0]);
    }
  };

  return (
    <Space direction="vertical" size="small" className={styles.main}>
      <Flex align="center" gap={8}>
        <p className={styles.heading}>Project:</p>
        <Select
          value={currentProject["project_id"]}
          onChange={onChangeProject}
          style={{ width: 200 }}
          disabled={activeKey === "1"}
        >
          {projects.map((project: any) => (
            <Select.Option key={project.project_id} value={project.project_id}>
              {project.project_name}
            </Select.Option>
          ))}
        </Select>
      </Flex>

      <Tabs
        items={items}
        activeKey={activeKey}
        onChange={toggle}
        tabPosition="top"
      />
    </Space>
  );
};

export default Requirements;
