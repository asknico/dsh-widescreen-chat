/**
 * Client half of `dsh-widescreen-chat`.
 *
 * The Conversation publishes a single width axis, `--dsh-chat-content-width`,
 * on `[data-conversation-content]`: the transcript column, the composer card,
 * the dock cards and the takeover cards all read it, and the host does px
 * arithmetic on it (`+ 32px`, `/ 2`, `* 0.64`). The host resolves that axis
 * adaptively but with a ceiling — `clamp(680px, column * 0.64, 920px)` — so on
 * a wide window the column stops growing and leaves large empty margins.
 *
 * The host also publishes `--dsh-conversation-column-width` (the live column
 * width in px) from a ResizeObserver. Resolving the axis against that keeps it
 * a real length, so every derived relationship stays intact, while removing the
 * ceiling: the content spans the whole column at every window size, with no
 * maximum width and no gutter of its own.
 */
const PLUGIN_ID = 'dsh-widescreen-chat'

/**
 * Share of the conversation column the content keeps. `1` fills the column, so
 * the only remaining inset is the scrollbar the column reserves for itself.
 * Lower it to 0.94 for a ~3% gutter per side.
 */
const CONTENT_SHARE = 1

const STYLESHEET = `
[data-conversation-content] {
  --dsh-chat-content-width: calc(
    var(--dsh-conversation-column-width, 100%) * ${CONTENT_SHARE}
  ) !important;
}

/* The two 10px drag strips sit 24px outside the column and need a gutter wider
   than 96px to keep a hit area; with the content filling the column they resolve
   to zero width, so hide the leftover col-resize zone instead of leaving a strip
   that promises a resize it cannot perform. */
[data-width-handle] {
  display: none !important;
}
`

window.__ModuleLoader__.load({
  id: PLUGIN_ID,
  factory() {
    return {
      apply(ctx) {
        // Owned by the plugin context: unloading the bundle removes the tag.
        ctx.effect(() => {
          const tag = document.createElement('style')
          tag.dataset.dshPlugin = PLUGIN_ID
          tag.textContent = STYLESHEET
          document.head.appendChild(tag)
          return () => {
            tag.remove()
          }
        })
      },
    }
  },
})
