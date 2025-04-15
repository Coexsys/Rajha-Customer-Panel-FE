import { Button as AntButton } from "antd"; // Rename to avoid conflict
import type { ButtonProps as AntButtonProps, ButtonType } from "antd/es/button"; // Import Ant Design's ButtonProps
import { TooltipComponent } from "@syncfusion/ej2-react-popups";
import type { Position } from "@syncfusion/ej2-react-popups";
import { useNavigate } from "react-router-dom";

// Create a type that omits conflicting properties from HTMLAttributes
type OmittedHTMLAttributes = Omit<React.HTMLAttributes<HTMLElement>, keyof AntButtonProps>;

// Extend the Ant Design ButtonProps with our custom props
export interface IconButtonProps extends AntButtonProps, OmittedHTMLAttributes {
  tooltip?: string;
  position?: Position;
  href?: string;
}

export const IconButton = ({
  tooltip = "",
  position = "TopCenter",
  href = "",
  type = "default",
  size = "large",
  shape = "circle",
  children,
  ...restProps // This now contains only props compatible with AntButton
}: IconButtonProps) => {
  const navigate = useNavigate();
  const tooltipMessage = tooltip.trim();
  
  const content = (
    <AntButton
      type={type}
      size={size}
      shape={shape}
      onClick={href ? () => navigate(href) : restProps.onClick}
      {...restProps}
    >
      {children}
    </AntButton>
  );

  return tooltipMessage ? (
    <TooltipComponent content={tooltipMessage} position={position}>
      {content}
    </TooltipComponent>
  ) : (
    content
  );
};