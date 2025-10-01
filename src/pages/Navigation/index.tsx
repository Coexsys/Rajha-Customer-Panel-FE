import { useState, useContext, useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Popover, Input, DatePicker, Select, message, Modal } from "antd";
import { Tabs, Tab, FormLabel, Button } from "../../components/common";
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
import request from "../../lib/request";
import { sortProjectsFunc } from "../../lib/functions";
import dayjs from "dayjs";
// Import driver.js
import { driver } from 'driver.js';
import 'driver.js/dist/driver.css';

// Extend Window interface for tour functions
declare global {
  interface Window {
    startNavigationTour: () => void;
    startTabTour: (tabName: string) => void;
  }
}

const Navigation = () => {
  const { currentProject, setCurrentProject, projects, setProjects, owners, profile, setProfile } =
    useContext(GlobalContext);
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const tab = queryParams.get("tab");

  // Ref to track component mount status
  const isMounted = useRef(true);
  const tourTriggered = useRef(false);

  // Create Project
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [name, setName] = useState<string>("");
  const [owner, setOwner] = useState<number>(0);
  const [createLoading, setCreateLoading] = useState<boolean>(false);

  const [showWarning, setShowWarning] = useState<boolean>(false);
  const [pendingTab, setPendingTab] = useState<string | null>(null);
  const mainTabRef = useRef<any>(null);
  const navigate = useNavigate();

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

  // Function to update profile.showtour to 0 after tour completion
  const updateShowTourFlag = async () => {
    try {
      // Update the profile locally first
      setProfile((prev: any) => ({ ...prev, show_tour: 0 }));

      // You can also make an API call here to persist the change
      // Example:
      // await request.post("profile/update", { showtour: 0 });

      console.log('✅ Updated profile.show_tour to 0');
    } catch (error) {
      console.error('❌ Failed to update showtour flag:', error);
    }
  };

  const handleTabChange = (newTab: string | null) => {
    const hasUnsavedChanges = mainTabRef.current?.checkUnsavedChanges();
    console.log(hasUnsavedChanges);

    if (hasUnsavedChanges && tab !== newTab) {
      setPendingTab(newTab);
      setShowWarning(true);
    } else {
      // Navigate directly if no unsaved changes
      navigateToTab(newTab);
    }
  };
  const navigateToTab = (newTab: string | null) => {
    const href = newTab === null ? "/navigation" : `/navigation?tab=${newTab}`;
    navigate(href);
  };
  const handleSaveAndContinue = async () => {
    // Trigger save in MainTab
    if (mainTabRef.current?.saveTasks) {
      await mainTabRef.current.saveTasks();
    }
    setShowWarning(false);
    if (pendingTab !== null) {
      navigateToTab(pendingTab);
    }
  };

  // Enhanced tour function
  const startTour = () => {
    console.log('🚀 Navigation: Starting tour...');

    // Prevent multiple tour instances
    if (tourTriggered.current) {
      console.log('🚫 Tour already triggered, skipping');
      return;
    }

    tourTriggered.current = true;

    // Small delay to ensure all elements are rendered
    setTimeout(() => {
      if (!isMounted.current) {
        console.log('⚠️ Component unmounted, canceling tour');
        return;
      }

      console.log('🔍 Navigation: Building tour steps...');

      // Check which elements are available
      const navbarExists = document.querySelector('[data-driver="navbar"]');
      const projectSelectorExists = document.querySelector('[data-driver="project-selector"]');
      const projectSettingsExists = document.querySelector('[data-driver="project-settings"]');
      const projectTabsExists = document.querySelector('[data-driver="project-tabs"]');
      const mainContentExists = document.querySelector('[data-driver="main-content"]');

      console.log('🔍 Navigation: Element availability check:', {
        navbar: !!navbarExists,
        projectSelector: !!projectSelectorExists,
        projectSettings: !!projectSettingsExists,
        projectTabs: !!projectTabsExists,
        mainContent: !!mainContentExists
      });

      const steps = [];

      // Welcome step
      steps.push({
        element: 'body',
        popover: {
          title: 'Welcome to Project Management Workbench!',
          description: navbarExists
            ? 'This tour will guide you through the navigation tabs and project management interface.'
            : 'This tour will guide you through the project management interface.',
          side: 'top',
          align: 'center'
        }
      });

      // Add navbar steps if navbar is present
      if (navbarExists) {
        steps.push(
          {
            element: '[data-driver="navbar"]',
            popover: {
              title: 'Main Navigation Menu',
              description: 'This navigation bar provides access to all major aspects of a Project on Coexsys project management workbench.',
              side: 'bottom',
              align: 'center'
            }
          },
          {
            element: '[data-driver="nav-home"]',
            popover: {
              title: 'Home - Project Navigation',
              description: 'Return to the main project navigation view where you can access different project views and manage project settings.',
              side: 'bottom',
              align: 'center'
            }
          },
          {
            element: '[data-driver="nav-collaboration"]',
            popover: {
              title: 'Team Collaboration',
              description: 'Access collaboration tools to work with your team members, share updates, and coordinate project activities.',
              side: 'bottom',
              align: 'center'
            }
          },
          {
            element: '[data-driver="nav-requirements"]',
            popover: {
              title: 'Requirements Management',
              description: 'Define, track, and manage project requirements. Document what needs to be delivered and track progress.',
              side: 'bottom',
              align: 'center'
            }
          },
          {
            element: '[data-driver="nav-assumptions"]',
            popover: {
              title: 'Project Assumptions',
              description: 'Document and manage project assumptions that may impact project planning, execution, and outcomes.',
              side: 'bottom',
              align: 'center'
            }
          },
          {
            element: '[data-driver="nav-documents"]',
            popover: {
              title: 'Project Documents',
              description: 'Store, organize, and manage all project-related documents in one centralized location.',
              side: 'bottom',
              align: 'center'
            }
          }
        );
      }

      // Add project management steps
      const projectElements = [
        {
          selector: '[data-driver="project-selector"]',
          title: 'Project Selection',
          description: 'Select and switch between different projects using this dropdown. You can see all your projects here, including their status (Open/Closed).',
          side: 'bottom',
          align: 'start'
        },
        {
          selector: '[data-driver="new-project"]',
          title: 'Create New Project',
          description: 'Click this button to create a new project. You can set the project name and assign an owner.',
          side: 'bottom',
          align: 'start'
        },
        {
          selector: '[data-driver="project-settings"]',
          title: 'Project Settings',
          description: 'Manage your project timeline and ownership here. Set start dates, end dates, and project owners.',
          side: 'bottom',
          align: 'end'
        },
        {
          selector: '[data-driver="project-tabs"]',
          title: 'Project Views',
          description: 'Navigate between different project views: Main view, Assign Resources, Kanban, and more specialized views.',
          side: 'top',
          align: 'center'
        },
        {
          selector: '[data-driver="main-content"]',
          title: 'Main Content Area',
          description: 'This area displays the content for the selected tab. Each view provides different tools and insights for managing your project.',
          side: 'top',
          align: 'center'
        }
      ];

      // Only add steps for elements that exist
      projectElements.forEach(({ selector, title, description, side, align }) => {
        if (document.querySelector(selector)) {
          steps.push({
            element: selector,
            popover: { title, description, side, align }
          });
        }
      });

      console.log('🚀 Navigation: Starting driver with', steps.length, 'steps');

      // Start the tour
      const driverObj = driver({
        showProgress: true,
        steps: steps,
        nextBtnText: 'Next →',
        prevBtnText: '← Previous',
        doneBtnText: 'Done!',
        progressText: 'Step {{current}} of {{total}}',
        showButtons: ['next', 'previous', 'close'],
        animate: true,
        overlayColor: 'black',
        overlayOpacity: 0.5,
        stagePadding: 4,
        stageRadius: 8,
        allowClose: true,
        smoothScroll: true,
        onDestroyed: () => {
          console.log('✅ Navigation: Tour completed');
          tourTriggered.current = false;
          // Update the showtour flag when tour is completed
          if (profile?.show_tour === 1 || profile?.show_tour === "1") {
            updateShowTourFlag();
          }
        }
      });

      driverObj.drive();
    }, 500); // Increased delay to match header timing
  };

  // Individual tab tour
  const startTabTour = (tabName: string) => {
    console.log('🎯 Navigation: Starting tab tour for:', tabName);

    const tabConfigs: { [key: string]: { title: string; description: string; element: string } } = {
      'main': {
        title: 'Main View',
        description: 'The Main view provides an overview of your project with key information, status updates, and general project details.',
        element: '[data-driver="tab-main"]'
      },
      'resource_allocation': {
        title: 'Assign Resources',
        description: 'Manage team members, assign resources to tasks, and track resource utilization across your project.',
        element: '[data-driver="tab-resource-allocation"]'
      },
      'resource_view': {
        title: 'Resource View',
        description: 'View detailed resource information, availability, and workload distribution for better resource planning.',
        element: '[data-driver="tab-resource-view"]'
      },
      'kanban': {
        title: 'Kanban Board',
        description: 'Visual task management using Kanban methodology. Track tasks through different stages from To Do to Done.',
        element: '[data-driver="tab-kanban"]'
      },
      'tasktimeline': {
        title: 'Task Timeline',
        description: 'View and manage task schedules, dependencies, and timelines in a chronological format.',
        element: '[data-driver="tab-tasktimeline"]'
      },
      'baseline': {
        title: 'Baseline Management',
        description: 'Set and compare project baselines to track changes and measure project performance against original plans.',
        element: '[data-driver="tab-baseline"]'
      },
      'critical_path': {
        title: 'Critical Path Analysis',
        description: 'Identify the critical path in your project to understand which tasks are essential for timely completion.',
        element: '[data-driver="tab-critical-path"]'
      },
      'performance': {
        title: 'Performance Analytics',
        description: 'Analyze project performance with metrics, charts, and reports to track progress and identify improvements.',
        element: '[data-driver="tab-performance"]'
      }
    };

    const config = tabConfigs[tabName];
    if (config) {
      setTimeout(() => {
        const element = document.querySelector(config.element);
        if (element) {
          const driverObj = driver({
            steps: [
              {
                element: config.element,
                popover: {
                  title: config.title,
                  description: config.description,
                  side: 'bottom',
                  align: 'center'
                }
              }
            ],
            doneBtnText: 'Got it!',
            showButtons: ['close'],
            animate: true,
            overlayColor: 'black',
            overlayOpacity: 0.3,
            stagePadding: 8,
            stageRadius: 8,
            allowClose: true,
            smoothScroll: true,
            onDestroyed: () => {
              // Update showtour flag for tab tours too if needed
              if (profile?.show_tour === 1 || profile?.show_tour === "1") {
                updateShowTourFlag();
              }
            }
          });

          driverObj.drive();
        }
      }, 100);
    }
  };

  // Auto-trigger tour when profile.show_tour is 1
  useEffect(() => {
    console.log('🎯 Navigation: Auto-tour check', {
      showTour: profile?.show_tour,
      showTourType: typeof profile?.show_tour,
      tourTriggered: tourTriggered.current,
      currentPath: window.location.pathname
    });

    // Check if we should auto-trigger the tour
    const shouldAutoTrigger = profile &&
      (profile.show_tour === 1 || profile.show_tour === "1") &&
      !tourTriggered.current &&
      (window.location.pathname.includes('/navigation') || window.location.pathname.includes('/psa/navigation'));

    if (shouldAutoTrigger) {
      console.log('🎯 Navigation: Auto-triggering tour');
      // Small delay to ensure all components are mounted
      setTimeout(() => {
        if (isMounted.current && !tourTriggered.current) {
          startTour();
        }
      }, 1000);
    }
  }, [profile?.show_tour, profile]);

  // Event listeners - Listen for ALL possible tour events
  useEffect(() => {
    console.log('🔗 Navigation: Setting up tour event listeners');

    const handleTourEvent = (event: CustomEvent) => {
      console.log('🎯 Navigation: Tour event received:', event.type, event.detail);

      if (event.detail?.tabName) {
        startTabTour(event.detail.tabName);
      } else {
        startTour();
      }
    };

    // Listen for all possible tour event names
    const tourEvents = [
      'startTour',
      'startNavigationTour',
      'startCombinedTour',
      'startMainTour'
    ];

    tourEvents.forEach(eventName => {
      window.addEventListener(eventName, handleTourEvent as EventListener);
    });

    // Listen for tab-specific tours
    window.addEventListener('startTabTour', handleTourEvent as EventListener);

    return () => {
      tourEvents.forEach(eventName => {
        window.removeEventListener(eventName, handleTourEvent as EventListener);
      });
      window.removeEventListener('startTabTour', handleTourEvent as EventListener);
    };
  }, [profile]);

  // Notify that navigation is loaded and ready
  useEffect(() => {
    console.log('📢 Navigation: Component mounted, notifying header');

    // Notify header that navigation is loaded and ready
    const notifyHeader = () => {
      window.dispatchEvent(new CustomEvent('navigationLoaded', {
        detail: {
          page: 'navigation',
          ready: true,
          currentProject: currentProject?.project_name,
          projectCount: projects.length,
          timestamp: Date.now()
        }
      }));

      // Also dispatch legacy event for compatibility
      window.dispatchEvent(new CustomEvent('navigationPageLoaded', {
        detail: {
          ready: true,
          timestamp: Date.now()
        }
      }));
    };

    // Small delay to ensure all DOM elements are ready
    setTimeout(notifyHeader, 200);

    // Also notify immediately
    notifyHeader();
  }, [currentProject, projects]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      isMounted.current = false;
      tourTriggered.current = false;
    };
  }, []);

  // Make tour available globally for manual testing
  useEffect(() => {
    (window as any).startNavigationTour = startTour;
    (window as any).startTabTour = startTabTour;

    console.log('🌐 Navigation: Global tour functions registered');
  }, []);

  // ... rest of your existing component code remains the same ...

  const onChangeProject = (value: number) => {
    const curProject =
      projects.find((r) => r["project_id"] == value) || projects[0];
    setCurrentProject(curProject);

    setSetting({
      id: curProject["project_id"],
      fromDate: curProject["schedule_start_date"],
      toDate: curProject["schedule_end_date"],
      owner: curProject["project_owner"],
    });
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
      message.error("Input the Project Name");
      return;
    }

    try {
      setCreateLoading(true);
      const result: any = await request.post("projects/create", {
        name,
        owner,
      });
      setProjects(result["projects"].sort(sortProjectsFunc));
      const createdProject = result["projects"].find(
        (r: any) => r["project_id"] == result["id"]
      );
      const curProj =
        createdProject || result["projects"].sort(sortProjectsFunc)[0];
      setCurrentProject(curProj);
      setSetting({
        id: curProj["project_id"],
        fromDate: curProj["schedule_start_date"],
        toDate: curProj["schedule_end_date"],
        owner: curProj["project_owner"],
      });
      setChanged(false);
      setIsOpen(false);
    } catch (error: any) {
      message.error(error.message || "Something went wrong");
    } finally {
      setCreateLoading(false);
    }
  };

  const onSave = async () => {
    if (!changed) return;
    if (currentProject["project_status"] === "Closed") return;

    try {
      setSaveLoading(true);
      const result: any = await request.post("projects/update", setting);
      setProjects(result["projects"].sort(sortProjectsFunc));
      setChanged(false);
      setCurrentProject((prev: any) => ({
        ...prev,
        schedule_start_date: setting.fromDate,
        schedule_end_date: setting.toDate,
        project_owner: setting.owner,
      }));
      message.success("Success");
    } catch (error: any) {
      message.error(error.message || "Something went wrong");
    } finally {
      setSaveLoading(false);
    }
  };

  const onClose = async () => {
    if (confirm("Closing the Project can not be undone, continue?")) {
      try {
        setCloseLoading(true);
        const result: any = await request.post("projects/close", {
          id: currentProject["project_id"],
        });
        setProjects(result["projects"].sort(sortProjectsFunc));
        setCurrentProject((prev: any) => ({
          ...prev,
          project_status: "Closed",
        }));
        message.success("Success");
      } catch (error: any) {
        message.error(error.message || "Something went wrong");
      } finally {
        setCloseLoading(false);
      }
    }
  };
  const createProjectContent = (
    <div style={{ width: 280 }}>
      <p className="mb-1">Project Name</p>
      <Input
        value={name}
        onChange={(e) => setName(e.target.value)}
        className="mb-2"
        readOnly={createLoading}
      />

      <p className="mb-1">Project Owner</p>
      <Select value={owner} onChange={setOwner} className="mb-6 w-full">
        <Select.Option key={0} value={0}>
          No Owner
        </Select.Option>
        {owners.map((r: any) => (
          <Select.Option key={r["id"]} value={r["id"]}>
            {r["name"]}
          </Select.Option>
        ))}
      </Select>

      <Button loading={createLoading} onClick={onCreate} block>
        Create
      </Button>
    </div>
  );

  // const createProjectContent = (
  //   <div style={{ width: 280 }}>
  //     <p className="mb-1">Project Name</p>
  //     <Input
  //       value={name}
  //       onChange={(e) => setName(e.target.value)}
  //       className="mb-2"
  //       readOnly={createLoading}
  //     />

  //     <p className="mb-1">Project Owner</p>
  //     <Select value={owner} onChange={setOwner} className="mb-6 w-full">
  //       <Select.Option key={0} value={0}>
  //         No Owner
  //       </Select.Option>
  //       {owners.map((r: any) => (
  //         <Select.Option key={r["id"]} value={r["id"]}>
  //           {r["name"]}
  //         </Select.Option>
  //       ))}
  //     </Select>

  //     <Button loading={createLoading} onClick={onCreate} block>
  //       Create
  //     </Button>
  //   </div>
  // );

  const content =
    tab === null ? (
      <MainTab ref={mainTabRef} />
    ) : tab === "resource_allocation" ? (
      <ResourceAllocationTab />
    ) : tab === "resource_view" ? (
      <ResourceViewTab />
    ) : tab === "kanban" ? (
      <KanbanTab />
    ) : tab === "tasktimeline" ? (
      <TaskTimelineTab />
    ) : tab === "baseline" ? (
      <BaselineTab />
    ) : tab === "critical_path" ? (
      <CriticalPathTab />
    ) : tab === "performance" ? (
      <PerformanceTab />
    ) : null;

  return (
    <div className="d-flex flex-column gap-2 pt-5 pb-4 h-full">
      <div className="d-flex justify-between items-center gap-2 nogrow noshrink">
        <div className="d-flex items-center" data-driver="project-selector">
          {/* <FormLabel label="Project">
            <Select
              value={currentProject["project_id"]}
              onChange={onChangeProject}
              style={{ width: 260 }}
            >
              {projects.map((project: any) => (
                <Select.Option
                  key={project.project_id}
                  value={project.project_id}
                >
                  {project.project_status !== "Open" && (
                    <span className="text-warning">[Closed] </span>
                  )}
                  {project.project_name}
                </Select.Option>
              ))}
            </Select>
          </FormLabel> */}
          <FormLabel label="Project">

            <Select

              value={currentProject["project_id"]}

              onChange={onChangeProject}

              style={{ width: 260 }}

              showSearch

              placeholder="Search projects..."

              optionFilterProp="label"

            >

              {projects.map((project: any) => {

                const label = `${project.project_status !== "Open" ? "[Closed] " : ""

                  }${project.project_name}`;



                return (

                  <Select.Option

                    key={project.project_id}

                    value={project.project_id}

                    label={label}

                  >

                    {project.project_status !== "Open" && (

                      <span className="text-warning">[Closed] </span>

                    )}

                    {project.project_name}

                  </Select.Option>

                );

              })}

            </Select>

          </FormLabel>

          <div data-driver="new-project">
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
          </div>
        </div>

        <div className="d-flex items-center gap-2" data-driver="project-settings">
          <FormLabel label="Schedule Start Date">
            <DatePicker
              value={
                dayjs(setting["fromDate"], "YYYY-MM-DD").isValid()
                  ? dayjs(setting["fromDate"], "YYYY-MM-DD")
                  : null
              }
              onChange={onChangeStartDate}
              disabled={currentProject["project_status"] === "Closed"}
              format={["YYYY-MM-DD"]}
            />
          </FormLabel>

          <FormLabel label="Schedule End Date">
            <DatePicker
              value={
                dayjs(setting["toDate"], "YYYY-MM-DD").isValid()
                  ? dayjs(setting["toDate"], "YYYY-MM-DD")
                  : null
              }
              onChange={onChangeEndDate}
              disabled={currentProject["project_status"] === "Closed"}
              format={["YYYY-MM-DD"]}
            />
          </FormLabel>

          <FormLabel label="Project Owner">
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
          </FormLabel>

          {changed && (
            <Button onClick={onSave} loading={saveLoading}>
              Save
            </Button>
          )}

          {currentProject["project_status"] === "Open" && (
            <Button variant="danger" onClick={onClose} loading={closeLoading}>
              Close Project
            </Button>
          )}
        </div>
      </div>

      <div className="d-flex flex-column flex-auto overflow-hidden">
        <div data-driver="project-tabs">
          <Tabs>
            <Tab href="/navigation" label="Main" active={tab === null} data-driver="tab-main" onClick={() => handleTabChange(null)} />
            <Tab
              href="/navigation?tab=resource_allocation"
              label="Assign Resources"
              active={tab === "resource_allocation"}
              data-driver="tab-resource-allocation"
              onClick={() => handleTabChange("resource_allocation")}
            />
            <Tab
              href="/navigation?tab=resource_view"
              label="Resource View"
              active={tab === "resource_view"}
              data-driver="tab-resource-view"
              onClick={() => handleTabChange("resource_view")}
            />
            <Tab
              href="/navigation?tab=kanban"
              label="Kanban"
              active={tab === "kanban"}
              data-driver="tab-kanban"
              onClick={() => handleTabChange("kanban")}
            />
            <Tab
              href="/navigation?tab=tasktimeline"
              label="TaskTimeline"
              active={tab === "tasktimeline"}
              data-driver="tab-tasktimeline"
              onClick={() => handleTabChange("tasktimeline")}
            />
            <Tab
              href="/navigation?tab=baseline"
              label="Baseline"
              active={tab === "baseline"}
              data-driver="tab-baseline"
              onClick={() => handleTabChange("baseline")}
            />
            <Tab
              href="/navigation?tab=critical_path"
              label="Critical Path"
              active={tab === "critical_path"}
              data-driver="tab-critical-path"
              onClick={() => handleTabChange("critical_path")}
            />
            <Tab
              href="/navigation?tab=performance"
              label="Performance"
              active={tab === "performance"}
              data-driver="tab-performance"
              onClick={() => handleTabChange("performance")}
            />
          </Tabs>
        </div>

        <div className="flex-auto overflow-auto" data-driver="main-content">{content}</div>
      </div>

      <div data-driver="comments">
        <Comment />
      </div>

      <Modal
        title="Unsaved Changes Warning"
        open={showWarning}
        onCancel={() => setShowWarning(false)}
        footer={[
          <Button key="cancel" onClick={() => setShowWarning(false)}>
            Cancel
          </Button>,
          <Button
            key="save"
            variant="primary"
            onClick={handleSaveAndContinue}
            className="mx-4"
          >
            Save & Continue
          </Button>,
        ]}
        width={500}
      >
        <p className="text-lg mb-4">
          You have unsaved records in the current work area. Please save them before leaving this section.
        </p>
      </Modal>
    </div>
  );
};

export default Navigation;