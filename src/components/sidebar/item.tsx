import { ChevronDown, type LucideProps } from "lucide-react";
import { type ForwardRefExoticComponent, type RefAttributes, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubItem,
} from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";

interface ISidebarItemProps {
  section: {
    title: string;
    icon: ForwardRefExoticComponent<Omit<LucideProps, "ref"> & RefAttributes<SVGSVGElement>>;
    items: {
      label: string;
      url: string;
    }[];
  };
  pathName: string;
}

export default function SidebarRow({ section, pathName }: ISidebarItemProps) {
  const defaulOpenState = useMemo(() => {
    return section.items.find((item) => item.url === pathName)?.url;
  }, [pathName, section.items]);

  const [open, setOpen] = useState(!!defaulOpenState);

  return (
    <SidebarMenu>
      <Collapsible className="group/collapsible" open={open} onOpenChange={setOpen}>
        <SidebarMenuItem>
          <CollapsibleTrigger asChild>
            <SidebarMenuButton>
              <section.icon strokeWidth={2.5} />
              <span className="font-bold">{section.title}</span>
              <ChevronDown className={cn("ml-auto", open && "rotate-180")} strokeWidth={2.5} />
            </SidebarMenuButton>
          </CollapsibleTrigger>
          <CollapsibleContent>
            <SidebarMenuSub>
              {section.items.map((item) => (
                <SidebarLiRow
                  key={item.label}
                  item={item}
                  isSelected={defaulOpenState === item.url}
                />
              ))}
            </SidebarMenuSub>
          </CollapsibleContent>
        </SidebarMenuItem>
      </Collapsible>
    </SidebarMenu>
  );
}

function SidebarLiRow({
  item,
  isSelected,
}: {
  item: { label: string; url: string };
  isSelected: boolean;
}) {
  return (
    <SidebarMenuSubItem
      className={cn(
        "p-1.5 rounded transition",
        isSelected ? "bg-gray-300" : "hover:bg-gray-200 active:bg-gray-300 ",
      )}
      key={item.label + item.url}
    >
      <Link to={item.url} className={cn("flex flex-row gap-2 font-medium")}>
        {/* <item.icon size={14} /> */}
        {item.label}
      </Link>
    </SidebarMenuSubItem>
  );
}
