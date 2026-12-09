// Chart tooltips and colours (9 Dec 2026)
// The rules Kelvin settled on while building Customers › Insights, shared so every chart
// hovers and colours the same way:
//  • Hover text is short: the column title on top (small, muted), then one line per item:
//    a colour swatch, the label, and the figure in bold. No sentences.
//  • Highcharts 12 passes the point itself to formatters; older builds wrap it in .point,
//    so read `this.point || this` and `(this.points[0].point || this.points[0])`.
//  • Colours below passed the dataviz validator (colour-blind and normal-vision separation,
//    3:1 on white). Two-group comparisons use the primary + a subtle grey-blue.

export const PRIMARY = '#2164f3'

// One colour per idea, used the same way on every chart
export const CHART_COLORS = {
    primary: PRIMARY,
    subtle: '#c5d0e3',          // the "other" group beside the primary (walk-ins, other months)
    subtleDot: '#8a97ad',       // the subtle group's swatch in a tooltip (the bar colour is too pale)
    violet: '#6a4ce2',          // coming back
    teal: '#00866b',            // first time / organisations
    pink: '#c2185b',            // female (male is the primary)
    orange: '#e8590c',          // points, below the team
    neutral: '#6b7280',         // "not given" / "never": a grey that still clears 3:1
    track: '#eef0f4',           // empty part of a ring or bar
    owed: ['#f0954a', '#d9480f', '#8a2c06'],     // an ordered ramp, light → dark (newest → oldest)
    recency: ['#0f4a96', '#338ced', '#84b9f3'],  // active → cooling → dormant
}
// Heat ramp for grids (one hue, light → dark). Use white text from the 4th step up.
export const HEAT = ['#eaf2fe', '#9dc8f7', '#338ced', '#1757ac', '#0e3d7e']

// Tooltip wrapper: no wrapping, readable line height, body ink
export const TIP_BOX = 'white-space:nowrap;line-height:1.5;color:#495057'

// The small muted title on top ("Tue 3 Dec", "Week of 2 Dec", "Dec 2026")
export const tipTitle = (t) => `<div style="color:#74788d;font-size:11px;margin-bottom:2px">${t}</div>`

// One line: swatch (optional) · label · bold figure
export const tipRow = (label, value, color) =>
    `<div>${color ? `<span style="display:inline-block;width:8px;height:8px;border-radius:2px;background:${color};margin-right:4px"></span>` : ''}${label} <b style="color:#212529">${value}</b></div>`

// Title + rows
export const shortTip = (title, rows) => `${tipTitle(title)}${rows.join('')}`

// Highcharts tooltip options from a function (pointIndex, context) → html
export function speakingTooltip(say, shared = true) {
    return {
        shared,
        formatter() {
            const first = this.points ? this.points[0] : this
            const i = (first.point || first).index
            return `<div style="${TIP_BOX}">${say(i, this)}</div>`
        },
    }
}
