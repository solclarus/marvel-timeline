import { Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { GroupBy, Grouping } from "@/lib/graph/groups";
import type { ViewMode } from "@/lib/graph/layout";
import type { MediaFilter } from "@/lib/graph/relations";
import { useI18n } from "@/lib/i18n";
import { openOverlay, useOverlay } from "@/lib/overlay";
import type { Display } from "@/lib/url-state";
import { useWide, useWider } from "@/lib/use-wide";

import { AboutDialog } from "./about-dialog";
import { CommandPalette } from "./command-palette";
import { FabBar } from "./fab";
import { SettingsMenu } from "./settings-menu";
import { ViewMenu } from "./view-menu";
import { ViewToolbar } from "./view-toolbar";
import type { DisplayTarget } from "./views";

interface Props {
  selectedId: string | null;
  display: Display;
  onDisplayChange: (display: DisplayTarget) => void;
  onProgressOpen: () => void;
  onRouteOpen: (id: string) => void;
  onCharacterOpen: (id: string) => void;
  onSearchSelect: (id: string) => void;
  mode: ViewMode;
  onModeChange: (mode: ViewMode) => void;
  media: MediaFilter;
  onMediaChange: (media: MediaFilter) => void;
  grouping: Grouping;
  onVisibleGroupsChange: (visible: Set<string>) => void;
  onGroupByChange: (by: GroupBy) => void;
}

export function CommandBar({
  selectedId,
  display,
  onDisplayChange,
  onProgressOpen,
  onRouteOpen,
  onCharacterOpen,
  onSearchSelect,
  mode,
  onModeChange,
  media,
  onMediaChange,
  grouping,
  onVisibleGroupsChange,
  onGroupByChange,
}: Props) {
  const { t } = useI18n();
  const [aboutOpen, setAboutOpen] = useOverlay("about");
  const search = (
    <Button
      variant="ghost"
      size="icon"
      aria-label={t.search}
      title={`${t.search} (/)`}
      onClick={() => openOverlay("palette")}
    >
      <Search className="size-4" />
    </Button>
  );
  const wide = useWide();
  const wider = useWider();
  const view = (
    <ViewMenu
      mode={mode}
      onModeChange={onModeChange}
      display={display}
      onDisplayChange={onDisplayChange}
      media={media}
      onMediaChange={onMediaChange}
      grouping={grouping}
      onVisibleChange={onVisibleGroupsChange}
      onGroupByChange={onGroupByChange}
      side={wide ? "left" : "top"}
    />
  );
  const menu = (
    <SettingsMenu
      onAbout={() => setAboutOpen(true)}
      onProgressOpen={onProgressOpen}
      onRouteOpen={onRouteOpen}
      side={wide ? "left" : "top"}
    />
  );
  const about = (
    <>
      <AboutDialog open={aboutOpen} onOpenChange={setAboutOpen} />
      <CommandPalette
        selectedId={selectedId}
        display={display}
        onDisplayChange={onDisplayChange}
        mode={mode}
        onModeChange={onModeChange}
        onProgressOpen={onProgressOpen}
        onRouteOpen={onRouteOpen}
        onCharacterOpen={onCharacterOpen}
        onAbout={() => setAboutOpen(true)}
        onSearchSelect={onSearchSelect}
      />
    </>
  );

  if (wider) {
    return (
      <div className="pointer-events-none fixed inset-x-4 top-4 z-40 flex items-start justify-between gap-3">
        <FabBar from="top" className="pointer-events-auto">
          <ViewToolbar
            mode={mode}
            onModeChange={onModeChange}
            display={display}
            onDisplayChange={onDisplayChange}
            media={media}
            onMediaChange={onMediaChange}
            grouping={grouping}
            onVisibleChange={onVisibleGroupsChange}
            onGroupByChange={onGroupByChange}
          />
        </FabBar>
        {/* Search and the menu stand bare, without a bar of their own. */}
        <div className="pointer-events-auto flex items-center gap-1 pt-2">
          {search}
          {menu}
        </div>
        {about}
      </div>
    );
  }
  if (wide) {
    return (
      <div className="pointer-events-none fixed top-4 right-4 z-40 flex flex-col items-end gap-3">
        <FabBar from="top" className="pointer-events-auto">
          {search}
        </FabBar>
        <FabBar from="top" className="pointer-events-auto">
          {view}
        </FabBar>
        <FabBar from="top" className="pointer-events-auto">
          {menu}
        </FabBar>
        {about}
      </div>
    );
  }
  return (
    <div className="fixed inset-x-4 bottom-4 z-40 flex justify-center gap-2 sm:bottom-6">
      <FabBar from="bottom">{search}</FabBar>
      <FabBar from="bottom">{view}</FabBar>
      <FabBar from="bottom">{menu}</FabBar>
      {about}
    </div>
  );
}
