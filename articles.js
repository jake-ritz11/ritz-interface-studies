import {historyStudy} from './history.js'
import {scheduleStudy} from './timeline.js'
import {loading} from './loading.js'
import {card,shell,filter,sticky} from './layout.js'
import {motion,latency} from './motion.js'
import {compare} from './interactions.js'
export const articles={
 card:{
  mount:card,
  prompt:'Drag the handle on the right edge. Try a long project name, hide the image, or change the reading direction.',
  heading:'The card knows how much room it has.',
  text:'A dashboard can have a 200 px sidebar and a 700 px content area at the same time. A viewport breakpoint would tell both cards the same thing. A container query lets each one choose its own layout.',
  detail:'Below 230 px, the team and task count stack. At 350 px, the team moves up beside a short title. Longer names keep the full row. At 420 px, the image moves to the side. At 640 px, progress gets its own column. Large previews scale down to fit your screen.',
  test:'Select the unbroken string and drag down to 180 px. The text wraps inside its own track. The combination of <code>minmax(0, 1fr)</code> and <code>overflow-wrap: anywhere</code> keeps the progress bar on screen.',
  css:['summit',/\.cardHolder|\.project\b|\.projectInfo|\.projectStats|\.landscape|\.progress|^@container \(width/],
  link:'See all three project cards',href:'workspace'
 },
 motion:{
  mount:motion,
  prompt:'Press Play, then drag the hollow control points or use the sliders. Compare how far each marker travels in the first quarter of the animation.',
  heading:'Where does the time go?',
  text:'With linear motion, a quarter of the time gives you a quarter of the distance. The default curve covers most of its distance early, then settles. That makes it a good starting point for a menu that needs to respond quickly.',
  detail:'Switch to Velocity. The horizontal line at 1× is constant speed. Above it the marker is moving faster than average. Below zero, it has reversed direction. Try Overshoot to see the return trip.',
  test:'The markers use a paused CSS animation. A negative delay moves each marker to the selected time. The chart solves the Bézier curve separately and estimates velocity from neighboring samples. The vertical scale on the velocity graph is limited to −2× through 7×. Changing duration affects absolute speed but leaves these ratios intact.',
  cssText:' ',
  link:'Compare two ways to animate a panel',href:'drawer'
 },
 save:{
  mount:latency,
  prompt:'Mark the same task complete in both versions with one click. Then turn on request failure and try again.',
  heading:'A promise to the user',
  text:'Version A waits for the server before showing a completed task. Version B marks the task complete immediately and keeps a pending message visible until the request finishes. That small message distinguishes an optimistic update from a confirmed save.',
  detail:'For a task you can reopen, I’d use B and keep the previous state available. For an action where a false success would be costly, I’d use A and make the waiting state explicit.',
  test:'The times here are a deterministic simulation. “0 ms” means the optimistic state is set when the click is handled. Actual paint time and network performance are not measured.',
  css:['labs',/\.savePanel|\.lane|\.timeline/],
  link:'Explore how timing changes motion',href:'motion'
 },
 loading:{
  mount:loading,
  prompt:'Load the same tasks three ways. Change the response time, then make a request fail and try again.',
  heading:'How much can you show before the data arrives?',
  text:'A spinner tells me something is happening. When I already know the shape of a task row, I can show where the title, status, and assignee will go. The pulse and shimmer both leave that space in place.',
  detail:'The pulse changes the brightness of the whole list. The shimmer moves a band of light across the rows. Both become still when reduced motion is on. If the request fails, the placeholders give way to an error and a retry button.',
  extra:`<h2 class="arrivalTitle">What if the rows arrive last?</h2>
  <p>Summit already knows the search field, statuses, and priorities. I can type “launch” or choose High while the tasks load. The first time I open the list, Assignee waits for the team directory. Once those names are available, I can use them across projects.</p>
  <p>Type “launch” at 0 seconds, then press Play. Switch to <strong>All at once</strong> and replay the same request. When can you start searching?</p>
  <div class="arrival"></div>
  <h3>What should arrive together?</h3>
  <p>I wait for a complete result before showing its rows, count, and status bars. An early “0 tasks” could look like an answer. If the request fails, I keep the search and filters so the user can retry without starting over.</p>
  <p>When two values only make sense as a pair, I wait for both. A progress bar needs the number completed and the total from the same update. A project title can appear as soon as it’s known.</p>
  <p>I’d hold the whole view back if even the project name depended on a permissions check. Once access is confirmed, each part can appear as soon as it’s useful.</p>
  <p class="reading">Further reading · <a href="https://www.carbondesignsystem.com/building-blocks/core/patterns/loading#progressive-loading">Carbon Design System on progressive loading</a></p>`,
  test:'In the first example, load the tasks once. Set the response time to 100 ms and replay. The previous list stays visible for the first 150 ms, so a fast response skips the loading animation. Try 3 seconds next, or turn on Simulate slow loading in Workspace.',
  css:['loading',/bone|sweep|pulse|wheel|spin|loadRows|prefers-reduced-motion/],
  link:'Try slow loading in Workspace',href:'workspace'
 },
 filter:{
  mount:filter,
  prompt:'Find high-priority work that’s still in progress. Narrow the results by assignee, then switch status without clearing your other choices.',
  heading:'Keep the other choices in view.',
  text:'Choose In progress and watch the other bars. They keep their counts. If every chart used the fully filtered list, the other three statuses would immediately drop to zero. You’d have to clear your selection to know what else was available.',
  detail:'Each bar uses the number of matching tasks divided by the matching total before the status filter. The list applies the status filter last. Select the same bar again to return to the wider result set.',
  test:'Use a search term with no matches. The search field and filter controls stay in place. Clear all restores the list without leaving the page.',
  css:['summit',/\.bars|\.sTools|\.pills|^@container content/],
  link:'Use these filters on your projects',href:'workspace'
 },
 history:{
  mount:historyStudy,
  prompt:'The team finished two more tasks, but progress fell from 75% to 67%. Play the week and watch what happens to the size of the list.',
  heading:'What changed in the calculation?',
  text:'On Monday, six of eight tasks were done. By Friday, the team had finished all eight, but four new tasks had joined the list. Eight divided by twelve gives you 67%, rounded to the nearest whole percent.',
  detail:'I paired each percentage with the counts behind it. The solid line shows how much the team finished. The dashed line shows everything the team agreed to do. Where the lines spread apart, more work is left.',
  test:'Go to Friday and turn on “Count only Monday’s 8 tasks.” You’ll see the team finished 100% of the original list. Open the task breakdown and select a number to follow a single task.',
  css:['data',/taskDot|histCursor|trackPoint|historyGrid|weekCell/],
  link:'Open a project’s history in Workspace',href:'workspace'
 },
 timeline:{
  mount:scheduleStudy,
  prompt:'You’re launching a website. Testing has to wait for the mobile layout. Try a one-day delay, then three days. When does the launch date change?',
  heading:'Why one day makes a difference',
  text:'There’s a free day between finishing the layout and starting the tests. A one-day delay fills that gap. A three-day delay pushes testing back two days, and the checklist and launch move with it.',
  detail:'That spare time is called a buffer. In the full schedule, turn on “Critical path” to highlight the tasks with no buffer. If any of them finishes late, so does the project.',
  test:'Open the full schedule and move “Polish pricing cards” one day later. Then move it one more day. Watch when the checklist starts to move. You can also change which tasks have to finish first under “Depends on.”',
  css:['data',/lessonTrack|lessonBar|timeGrid|linksLayer|timeBar|dayTrack|ghostBar/],
  link:'Plan a project in Workspace',href:'workspace'
 },
 sticky:{
  mount:sticky,
  prompt:'Jump halfway down the list. Switch between Scroll away and Sticky, then try to find a task without scrolling back up.',
  heading:'Which controls do you need halfway down?',
  text:'I keep search and filters in reach because either can be the next action on any row. The status chart and filter chips scroll away to leave more room for tasks.',
  detail:'The task list owns the scrollbar. Its toolbar uses <code>position: sticky</code> and <code>top: 0</code>, so it stays inside that list. Scroll the whole page and the toolbar leaves with the example.',
  test:'Choose Sticky and jump halfway. Try Shift + Tab from a task near the top. The list reserves space for the toolbar with <code>scroll-padding</code>. A ResizeObserver measures its height again when the filters wrap onto another line.',
  css:['summit',/taskToolbar|sPage\.hasTools|unpinned/],
  link:'Use sticky filters in Workspace',href:'workspace'
 },
 shell:{
  mount:shell,
  prompt:'Open a task, then drag the workspace edge inward. Keep the editor open and see which controls stay available.',
  heading:'Decide what gets the last 300 pixels.',
  text:'The task title and assignee stay visible as the list narrows. Status becomes a compact symbol and priority moves into task details. On phones, the task form slides up from the bottom. The fields scroll independently so the save action stays within reach.',
  detail:'The workspace decides how to place the panels. A second, nested container measures only the task list. Even on a wide screen, opening the editor can leave the list too narrow for all of its columns.',
  test:'Open the editor, enter a few words, then resize. The same form stays mounted while its positioning changes. The draft survives the breakpoint.',
  css:['summit',/\.sContent|\.editor|^@container (content|summit)/],
  link:'Open the full workspace',href:'workspace'
 },
 drawer:{
  mount:r=>compare(r,'drawer'),
  prompt:'Open both task panels. Increase the duration, then open and close each one in quick succession.',
  heading:'Motion has a starting point.',
  text:'The first panel uses separate entry and exit keyframes. Its exit assumes the panel is already open. If you reverse direction halfway, the animation starts at the wrong location.',
  detail:'The second panel transitions between two states. A reversal begins from the currently rendered position, so the panel follows the latest intent. The difference is easiest to see around 800 ms.',
  test:'For a frequently used editor I’d bring the duration back down to around 200 ms. The slower setting is useful for inspecting the movement.',
  css:['labs',/\.drawerBox|^@keyframes (enterPanel|exitPanel)/],
  link:'Tune your own easing curve',href:'motion'
 },
 tips:{
  mount:r=>compare(r,'tips'),
  prompt:'Move slowly over Bold until its name appears. Then move directly to Italic and Underline. Try the same sequence with Tab.',
  heading:'The second hover means something different.',
  text:'A short delay on the first tool keeps labels from flashing while you move across the page. After a label opens, there’s a good chance you’re looking for a neighboring command.',
  detail:'Version B shares that first delay across the toolbar. For 320 ms after you leave a button, another label can appear immediately. A small timer tracks that window. CSS handles the transition and the no-delay state.',
  test:'The toolbar buttons change a local text sample. Their accessible names are always present, even when their visual labels are hidden.',
  css:['labs',/\.format|\.warm/],
  link:'See another small interaction',href:'pop'
 },
 pop:{
  mount:r=>compare(r,'pop'),
  prompt:'Open Actions in both panels, then move the triggers to another corner. Switch to Status and try the same motion with a dropdown.',
  heading:'Give the menu a point of origin.',
  text:'Version A grows from the center. In B, the corner next to the trigger stays put. I scale the background and fade in the labels separately so the letters stay sharp throughout the transition.',
  detail:'Actions and Status share a surface, but the controls have different jobs. An action runs once. A dropdown remembers a value. Its checkmark stays on the selection while the highlight follows your pointer or arrow keys.',
  test:'Open Status and type “d” to find Done. Press Escape and reopen it. The earlier choice is still checked. Try again with Enter to confirm. You can use the same controls in the task filters.',
  css:['select',/menuSurface|pickOption|pickScroll/],
  link:'Try the dropdowns in the task list',href:'filter'
 }
}
export function getCSS(article){
 if(article.cssText)return article.cssText
 const [file,selectors]=article.css
 const sheet=[...document.styleSheets].find(s=>s.href?.includes('/'+file+'.css'))
 if(!sheet)return '/* Stylesheet unavailable */'
 function format(rule){
 const header=rule.cssText.split('{')[0].trim()
 if(rule.cssRules?.length)return header+' {\n'+[...rule.cssRules].map(format).join('\n').replace(/^/gm,'  ')+'\n}'
 const body=rule.style?.cssText||''
 return header+' {\n  '+body.replaceAll('; ',';\n  ')+'\n}'
 }
 return [...sheet.cssRules].filter(r=>selectors.test(r.cssText)).map(format).join('\n\n')
}
