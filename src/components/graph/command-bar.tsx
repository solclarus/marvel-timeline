import type { GroupBy, Grouping } from "@/lib/graph/groups";
import type { ViewMode } from "@/lib/graph/layout";
import type { MediaFilter } from "@/lib/graph/relations";
import { useOverlay } from "@/lib/overlay";
import type { Display } from "@/lib/url-state";
import { useWide, useWider } from "@/lib/use-wide";

import { AboutDialog } from "./about-dialog";
import { CommandPalette } from "./command-palette";
import { FabBar } from "./fab";
import { SearchBox } from "./search-box";
import { SettingsMenu } from "./settings-menu";
import { ViewMenu } from "./view-menu";
import { ViewToolbar } from "./view-toolbar";

interface Props {
  selectedId: string | null;
  display: Display;
  onDisplayChange: (display: Display) => void;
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

// Every map-wide control, three in all: search, the view (map or list, the
// order, posters or titles), and the menu (the viewer's own card; filters
// and lines; settings and About). At the bottom, within thumb reach, search
// stands apart from the other two; on wide screens search sits alone at
// the top right with the other two under it, clear of the sidebar card.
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
  const [aboutOpen, setAboutOpen] = useOverlay("about");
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

  // Widest: the view controls laid out along the top, beside the search.
  if (wider) {
    return (
      // A bar along the top: the view controls on the left, the search and
      // the menu on the right; the card sits below it.
      <div className="pointer-events-none fixed inset-x-4 top-4 z-40 flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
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
        </div>
        <div className="flex items-center gap-3">
          <FabBar from="top" className="pointer-events-auto w-72">
            <SearchBox onSelect={onSearchSelect} side="bottom" />
          </FabBar>
          <FabBar from="top" className="pointer-events-auto">
            {menu}
          </FabBar>
        </div>
        {about}
      </div>
    );
  }
  if (wide) {
    return (
      <div className="pointer-events-none fixed top-4 right-4 z-40 flex flex-col items-end gap-3">
        <FabBar from="top" className="pointer-events-auto w-80">
          <SearchBox onSelect={onSearchSelect} side="bottom" />
        </FabBar>
        <FabBar from="top" className="pointer-events-auto flex-col">
          {view}
          {menu}
        </FabBar>
        {about}
      </div>
    );
  }
  return (
    <div className="fixed inset-x-4 bottom-4 z-40 flex justify-center gap-2 sm:bottom-6">
      <FabBar from="bottom" className="min-w-0 flex-1 sm:w-80 sm:flex-none">
        <SearchBox onSelect={onSearchSelect} side="top" />
      </FabBar>
      <FabBar from="bottom">
        {view}
        {menu}
      </FabBar>
      {about}
    </div>
  );
}
