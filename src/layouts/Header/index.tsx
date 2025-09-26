import { useContext } from "react";
import { Notification, ProfileButton } from "../../components/header";
import { QuestionCircleOutlined } from '@ant-design/icons';
import { Link } from "react-router-dom";
import { GlobalContext } from "../../lib/context";
import { IconButton } from "../../components/common";
import { IconHelp } from "@tabler/icons-react";
import React, { useState, useEffect, useRef } from 'react';
import { Flex, Button } from "antd";

declare global {
  interface Window {
    triggerTourFromHeader: () => void;
    headerState: {
      isOnDashboardPage: boolean;
      currentDashboardTab: string;
      isOnNavigationPage: boolean;
      isNavbarLoaded: boolean;
      isNavigationReady: boolean;
      shouldShowHelp: boolean;
    };
  }
}

interface HeaderProps {
  onHelpClick?: () => void;
  showHelp?: boolean;
}

const Header: React.FC<HeaderProps> = ({ onHelpClick, showHelp = false }) => {
  const { profile } = useContext(GlobalContext);
  const image_path = `${process.env.REACT_APP_BASE_URL || ""}` + "/images/logo.jpg";
  const [currentDashboardTab, setCurrentDashboardTab] = useState("1");
  const [isOnDashboardPage, setIsOnDashboardPage] = useState(false);
  const [isOnNavigationPage, setIsOnNavigationPage] = useState(false);
  const [isNavbarLoaded, setIsNavbarLoaded] = useState(false);
  const [isNavigationReady, setIsNavigationReady] = useState(false);
  const [autoTourTriggered, setAutoTourTriggered] = useState(false);
  
  // Add ref to track if component is mounted
  const isMounted = useRef(true);

  useEffect(() => {
    // Check current page - specifically look for psa/navigation path
    const currentPath = window.location.pathname;
    const isDashboard = currentPath.includes('/dashboard');
    const isNavigation = currentPath.includes('/navigation') || currentPath.includes('/psa/navigation');
    setIsOnDashboardPage(isDashboard);
    setIsOnNavigationPage(isNavigation);

    console.log('🔍 Header: Page detection -', { 
      currentPath, 
      isDashboard, 
      isNavigation,
      profileShowTour: profile?.show_tour 
    });

    // Listen for dashboard tab changes
    const handleTabChange = (event: CustomEvent) => {
      console.log('📋 Header: Dashboard tab changed to', event.detail.activeTab);
      setCurrentDashboardTab(event.detail.activeTab);
    };

    // Listen for navigation page loaded (updated event name)
    const handleNavigationLoaded = (event: CustomEvent) => {
      console.log('🏠 Header: Navigation loaded event received', event.detail);
      setIsOnNavigationPage(true);
      setIsNavigationReady(event.detail.ready || true);
    };

    // Listen for navbar loaded
    const handleNavbarLoaded = () => {
      console.log('📱 Header: Navbar loaded');
      setIsNavbarLoaded(true);
    };

    // Legacy event handlers for backward compatibility
    const handleNavigationPageLoaded = (event: CustomEvent) => {
      console.log('🏠 Header: Navigation page loaded (legacy)');
      setIsOnNavigationPage(true);
      setIsNavigationReady(true);
    };

    // Set up all event listeners
    window.addEventListener('dashboardTabChange' as any, handleTabChange);
    window.addEventListener('navigationLoaded', handleNavigationLoaded);
    window.addEventListener('navigationPageLoaded' as any, handleNavigationPageLoaded);
    window.addEventListener('navbarLoaded', handleNavbarLoaded);

    return () => {
      isMounted.current = false;
      window.removeEventListener('dashboardTabChange' as any, handleTabChange);
      window.removeEventListener('navigationLoaded', handleNavigationLoaded);
      window.removeEventListener('navigationPageLoaded' as any, handleNavigationPageLoaded);
      window.removeEventListener('navbarLoaded', handleNavbarLoaded);
    };
  }, [profile?.show_tour]); // Add profile?.show_tour as dependency

  // Auto-trigger tour when profile.show_tour is 1
  useEffect(() => {
    console.log('🎯 Header: Auto-tour effect triggered', {
      showTour: profile?.show_tour,
      showTourType: typeof profile?.show_tour,
      autoTourTriggered,
      isOnNavigationPage,
      isNavigationReady,
      isOnDashboardPage,
      currentDashboardTab,
      isMounted: isMounted.current,
      currentPath: window.location.pathname
    });

    // Only proceed if profile exists and show_tour is 1 (handle both number and string)
    const shouldTrigger = profile && (profile.show_tour === 1 || profile.show_tour === "1");
    if (!shouldTrigger || autoTourTriggered || !isMounted.current) {
      console.log('🚫 Auto-tour conditions not met:', { shouldTrigger, autoTourTriggered, isMounted: isMounted.current });
      return;
    }

    console.log('🎯 Auto-triggering tour because profile.show_tour is 1');
    
    // Wait for page to be ready before starting tour
    const triggerAutoTour = () => {
      if (!isMounted.current) {
        console.log('⚠️ Component unmounted, skipping auto tour');
        return;
      }

      // Force trigger for psa/navigation path
      if (window.location.pathname.includes('/psa/navigation')) {
        console.log('🚀 Starting auto tour for psa/navigation path (forced)');
        handleHelpClick();
        setAutoTourTriggered(true);
        return;
      }

      if (isOnNavigationPage) {
        if (isNavigationReady) {
          console.log('🚀 Starting auto tour for navigation page (ready)');
          handleHelpClick();
          setAutoTourTriggered(true);
        } else {
          // Navigation page but not ready yet, wait a bit more
          console.log('⏳ Navigation page detected but not ready, waiting...');
          setTimeout(() => {
            if (isMounted.current && !autoTourTriggered) {
              triggerAutoTour();
            }
          }, 500);
        }
      } else if (isOnDashboardPage && currentDashboardTab === "1") {
        console.log('🚀 Starting auto tour for dashboard page');
        handleHelpClick();
        setAutoTourTriggered(true);
      } else {
        // For other pages or when components are loaded
        console.log('🚀 Starting auto tour for current page (fallback)');
        setTimeout(() => {
          if (isMounted.current && !autoTourTriggered) {
            handleHelpClick();
            setAutoTourTriggered(true);
          }
        }, 1000);
      }
    };

    // Small initial delay to ensure components are mounted
    const timeoutId = setTimeout(() => {
      if (isMounted.current) {
        triggerAutoTour();
      }
    }, 800); // Increased delay for better reliability

    return () => {
      clearTimeout(timeoutId);
    };
  }, [
    profile?.show_tour, 
    isOnNavigationPage, 
    isNavigationReady, 
    isOnDashboardPage, 
    currentDashboardTab, 
    autoTourTriggered,
    profile // Add entire profile object as dependency
  ]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      isMounted.current = false;
    };
  }, []);

  const handleHelpClick = () => {
    console.log('🔧 Header: handleHelpClick called', {
      isOnDashboardPage,
      currentDashboardTab,
      isOnNavigationPage,
      isNavigationReady,
      isNavbarLoaded
    });

    // Trigger tour based on current page and available components
    if (isOnDashboardPage && currentDashboardTab === "1") {
      console.log('🚀 Header: Starting dashboard tour');
      window.dispatchEvent(new CustomEvent('startDashboardTour', {
        detail: { source: 'header', timestamp: Date.now() }
      }));
    } else if (isOnNavigationPage) {
      if (!isNavigationReady) {
        console.warn('⚠️ Header: Navigation not ready, waiting...');
        // Retry after a short delay
        setTimeout(() => {
          if (isNavigationReady) {
            handleHelpClick();
          } else {
            console.warn('⚠️ Header: Navigation still not ready, starting anyway');
            window.dispatchEvent(new CustomEvent('startTour', {
              detail: { source: 'header', timestamp: Date.now() }
            }));
          }
        }, 500);
        return;
      }

      console.log('🚀 Header: Starting navigation tour');
      // Use the simplified event name that Navigation component listens for
      window.dispatchEvent(new CustomEvent('startTour', {
        detail: { 
          source: 'header',
          hasNavbar: isNavbarLoaded,
          timestamp: Date.now()
        }
      }));
    } else {
      // For other pages, try to trigger a generic tour
      console.log('🚀 Header: Starting generic tour');
      window.dispatchEvent(new CustomEvent('startTour', {
        detail: { source: 'header', timestamp: Date.now() }
      }));
    }
    
    // Call the passed callback if it exists
    if (onHelpClick) {
      onHelpClick();
    }
  };

  // Determine if help button should be shown
  const shouldShowHelp = showHelp || (isOnDashboardPage && currentDashboardTab === "1") || isOnNavigationPage;

  // Make functions available globally for testing
  useEffect(() => {
    window.triggerTourFromHeader = handleHelpClick;
    window.headerState = {
      isOnDashboardPage,
      currentDashboardTab,
      isOnNavigationPage,
      isNavbarLoaded,
      isNavigationReady,
      shouldShowHelp
    };
  }, [isOnDashboardPage, currentDashboardTab, isOnNavigationPage, isNavbarLoaded, isNavigationReady, shouldShowHelp]);

  return (
    <header className="bg-white py-2 border-bottom">
      <div className="d-flex justify-between items-center h-5 container">
        <Link to="/">
          <img src={image_path} alt="" style={{ height: 20 }} />
        </Link>

        <div className="d-flex items-center">
          {profile["user_role"] === "Admin" && (
            <a href="/cxspsa/dashboard" className="mx-4 text-primary">
              Admin Workbench
            </a>
          )}

          {/* <Notification /> */}

          <Button
            type="primary"
            shape="circle"
            icon={<QuestionCircleOutlined />}
            onClick={handleHelpClick}
            title="Start guided tour"
            style={{ 
              backgroundColor: '#c30a6e',
              borderColor: '#c30a6e',
              boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
            }}
          />

          <ProfileButton />
        </div>
      </div>
    </header>
  );
};

export default Header;