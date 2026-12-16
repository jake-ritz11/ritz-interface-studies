# @ritz interface conventions

Keep layouts steady as content changes. Reserve room for scrollbars on both axes, including horizontal scrolling inside charts, schedules, and tables. Use stable gutters for vertical scrolling. For horizontal overflow, account for the native scrollbar height without adding blank space on systems with overlay scrollbars. Test going into and out of overflow, including during drag, resize, reset, and filter changes. Check that the surrounding controls and page do not move.
