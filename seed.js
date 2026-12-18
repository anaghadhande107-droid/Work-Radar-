// Seeded workspace for Nexora Digital, a digital marketing agency.
// Dates are offsets from the moment the workspace is first opened so the demo always reads as current.

export function buildSeed(base = new Date()) {
  const day0 = new Date(base); day0.setHours(0, 0, 0, 0);
  const ago = (min) => base.getTime() - min * 60000;
  const at = (d, h = 10, m = 0) => { const x = new Date(day0); x.setDate(x.getDate() + d); x.setHours(h, m, 0, 0); return x.getTime(); };

  const company = { name: 'Nexora Technologies', workspace: 'nexora.workradar.app' };

  const departments = [
    { id: 'seo', name: 'SEO', head: 'ira' },
    { id: 'perf', name: 'Performance Marketing', head: 'tanmay' },
    { id: 'social', name: 'Social Media', head: 'zubin' },
    { id: 'creative', name: 'Creative', head: 'kiara' },
    { id: 'brand', name: 'Brand and Product Marketing', head: 'veronica' },
    { id: 'web', name: 'Web Development', head: 'rehan' },
    { id: 'analytics', name: 'Marketing Analytics', head: 'reyansh' }
  ];

  const roles = [
    { id: 'admin', name: 'Marketing leadership', scope: 'Every team', can: ['view_all', 'assign', 'create', 'request_update', 'submit', 'review', 'escalate', 'resolve', 'due', 'comment', 'close', 'integrations', 'roles'] },
    { id: 'manager', name: 'Team lead', scope: 'Own team and its handoffs', can: ['assign', 'create', 'request_update', 'submit', 'review', 'escalate', 'resolve', 'due', 'comment', 'close'] },
    { id: 'member', name: 'Team member', scope: 'Own team', can: ['request_update', 'submit', 'comment', 'resolve_own', 'close_own'] }
  ];

  const P = (id, name, title, dept, role, manager, extra = {}) => ({ id, name, title, dept, role, manager, avatar: `img/av/${id}.jpg`, ...extra });
  const users = [
    P('elena', 'Elena Shekhawat', 'Digital Marketing Manager', null, 'admin', null),
    P('alice', 'Alice Singhania', 'Client Account Director', null, 'admin', 'elena'),
    P('ira', 'Ira Menon', 'SEO Manager', 'seo', 'manager', 'elena'),
    P('tvisha', 'Tvisha Rao', 'SEO Team Lead', 'seo', 'member', 'ira'),
    P('shaurya', 'Shaurya Mehta', 'Senior SEO Specialist', 'seo', 'member', 'tvisha'),
    P('arohi', 'Arohi Nambiar', 'SEO Analyst', 'seo', 'member', 'shaurya'),
    P('advait', 'Advait Kulkarni', 'Technical SEO Specialist', 'seo', 'member', 'shaurya'),
    P('zoya', 'Zoya Lakhani', 'SEO Content Writer', 'seo', 'member', 'shaurya'),
    P('anaya', 'Anaya Chopra', 'SEO Content Strategist', 'seo', 'member', 'shaurya'),
    P('tanmay', 'Tanmay Kelkar', 'Performance Marketing Manager', 'perf', 'manager', 'elena'),
    P('kian', 'Kian Malhotra', 'Paid Media Specialist', 'perf', 'member', 'tanmay'),
    P('zubin', 'Zubin Sethi', 'Social Media Lead', 'social', 'manager', 'elena'),
    P('veronica', 'Veronica D’Souza', 'Product Marketing Manager', 'brand', 'manager', 'elena'),
    P('meher', 'Meher Khanna', 'Brand Manager', 'brand', 'member', 'veronica'),
    P('inaya', 'Inaya Siddiqui', 'Brand Strategist', 'brand', 'member', 'veronica'),
    P('kiara', 'Kiara Sen', 'Creative Lead', 'creative', 'manager', 'elena'),
    P('vedant', 'Vedant Shetty', 'Video Editor', 'creative', 'member', 'kiara'),
    P('rehan', 'Rehan Kapoor', 'Web Development Lead', 'web', 'manager', 'elena'),
    P('yohaan', 'Yohaan Sabharwal', 'Front-end Developer', 'web', 'member', 'rehan'),
    P('reyansh', 'Reyansh Bhatia', 'Marketing Analytics Lead', 'analytics', 'manager', 'elena'),
    P('hannah', 'Hannah Park', 'Brand Director at Cascade Outfitters', null, 'client', null, { client: true, city: 'Seattle' })
  ];

  const projects = [
    { id: 'organic', name: 'Organic growth', client: 'Larkspur Realty', summary: 'Keyword research, landing page content and technical SEO to grow organic enquiries for Larkspur Realty, a real estate developer in Mumbai.', owner: 'ira', depts: ['seo', 'web', 'analytics'] },
    { id: 'cascade', name: 'Organic and paid search', client: 'Cascade Outfitters', summary: 'Collection page SEO for Cascade Outfitters, an outdoor retailer in Seattle, with paid search covering terms that do not rank yet.', owner: 'alice', depts: ['seo', 'web', 'perf', 'analytics'] },
    { id: 'brand', name: 'Nexora website', summary: 'Brand guidelines and search-led services pages for nexora.com.', owner: 'veronica', depts: ['seo', 'brand', 'creative', 'web'] }
  ];

  const milestones = [
    { id: 'm4', project: 'organic', name: 'Technical SEO audit', due: at(-3, 18), deliveredAt: at(-1, 15) },
    { id: 'm5', project: 'organic', name: 'Location landing pages live', due: at(2, 12), deliveredAt: null },
    { id: 'm6', project: 'organic', name: 'January content calendar', due: at(20, 18), deliveredAt: null },
    { id: 'm1', project: 'cascade', name: 'SEO audit and benchmark', due: at(-10, 18), deliveredAt: at(-10, 15) },
    { id: 'm2', project: 'cascade', name: 'Winter collection pages live', due: at(3, 20), deliveredAt: null },
    { id: 'm3', project: 'cascade', name: 'Paid search for terms that do not rank', due: at(4, 20), deliveredAt: null },
    { id: 'm9', project: 'cascade', name: 'Monthly search report to Cascade', due: at(6, 18), deliveredAt: null },
    { id: 'm7', project: 'brand', name: 'Brand guidelines v2', due: at(-12, 18), deliveredAt: at(-13, 12) },
    { id: 'm8', project: 'brand', name: 'Services pages live on nexora.com', due: at(9, 18), deliveredAt: null }
  ];

  const outcomes = [
    { id: 'o3', milestone: 'm5', title: 'More organic enquiries for the Powai, Thane and Andheri projects', value: null },
    { id: 'o1', milestone: 'm2', title: 'Collection pages rank before the winter sale', value: null },
    { id: 'o2', milestone: 'm3', title: 'Paid search covers the terms that do not rank yet', value: null },
    { id: 'o4', milestone: 'm9', title: 'Cascade sees organic and paid results in one report', value: null },
    { id: 'o5', milestone: 'm7', title: 'One brand standard across every channel', value: 'Delivered' }
  ];

  const T = (id, title, project, milestone, dept, owner, status, priority, due, extra = {}) =>
    ({ id, title, project, milestone, dept, owner, status, priority, due: at(due, 18), created: at(due - 9, 10), doneAt: status === 'done' ? at(due, 15) : null, blocker: null, blockedHours: 0, ...extra });
  const tasks = [
    T('o10', 'Competitor content gap analysis', 'organic', 'm5', 'seo', 'arohi', 'done', 'medium', -6),
    T('o4', 'Keyword research for Powai, Thane and Andheri', 'organic', 'm5', 'seo', 'arohi', 'done', 'high', -4, {
      blocker: { text: 'The keyword research tool licence expired.', raisedAt: at(-6, 10), raisedBy: 'arohi', category: 'Access', escalated: null, resolvedAt: at(-6, 22) }, blockedHours: 4 }),
    T('o3', 'Content briefs for the location pages', 'organic', 'm5', 'seo', 'tvisha', 'done', 'high', -3),
    T('o12', 'Write the location page content', 'organic', 'm5', 'seo', 'zoya', 'done', 'high', -2),
    T('o1', 'Page speed and Core Web Vitals fixes', 'organic', 'm5', 'web', 'rehan', 'in_review', 'high', -1),
    T('o11', 'Schema markup and internal linking', 'organic', 'm5', 'seo', 'advait', 'in_progress', 'high', 1),
    T('o5', 'SEO review and launch of the location pages', 'organic', 'm5', 'seo', 'tvisha', 'blocked', 'high', 2, {
      blocker: { text: 'The pages cannot go live until mobile load time passes Core Web Vitals.', raisedAt: at(-1, 12), raisedBy: 'tvisha', on: 'rehan', category: 'Dependency', escalated: null, resolvedAt: null }, blockedHours: 6 }),
    T('o2', 'Crawl and indexation fixes', 'organic', 'm4', 'seo', 'advait', 'done', 'high', -1),
    T('a1', 'Organic search dashboard', 'organic', 'm4', 'analytics', 'reyansh', 'done', 'medium', -5, {
      blocker: { text: 'The Search Console API quota ran out.', raisedAt: at(-8, 10), raisedBy: 'reyansh', category: 'Access', escalated: null, resolvedAt: at(-6, 10) }, blockedHours: 12 }),
    T('o7', 'Weekly rankings and organic enquiries report', 'organic', 'm6', 'seo', 'arohi', 'in_progress', 'medium', 1),
    T('o9', 'Keyword clusters for January', 'organic', 'm6', 'seo', 'shaurya', 'in_progress', 'high', 5),
    T('o8', 'January content calendar', 'organic', 'm6', 'seo', 'ira', 'todo', 'medium', 14),
    T('o6', 'Refresh project pages losing traffic', 'organic', 'm6', 'seo', 'anaya', 'in_progress', 'medium', 6),
    T('c1', 'Keyword research for winter collections', 'cascade', 'm2', 'seo', 'shaurya', 'done', 'high', -4),
    T('c2', 'Client sign-off on the keyword map', 'cascade', 'm2', 'seo', 'shaurya', 'blocked', 'high', -1, {
      blocker: { text: 'Cascade has not approved the keyword map so the content briefs cannot be finalised.', raisedAt: at(-2, 11), raisedBy: 'shaurya', on: 'hannah', category: 'Dependency', escalated: null, resolvedAt: null }, blockedHours: 18 }),
    T('c3', 'Content briefs for collection pages', 'cascade', 'm2', 'seo', 'tvisha', 'in_progress', 'high', 1),
    T('c4', 'Collection page content', 'cascade', 'm2', 'seo', 'zoya', 'todo', 'high', 2),
    T('c7', 'Add content and metadata to collection pages', 'cascade', 'm2', 'web', 'yohaan', 'todo', 'high', 3),
    T('a3', 'Organic conversion tracking in GA4', 'cascade', 'm2', 'analytics', 'reyansh', 'in_progress', 'medium', 2),
    T('c5', 'Paid and organic keyword overlap', 'cascade', 'm3', 'seo', 'shaurya', 'done', 'medium', -3),
    T('c6', 'Search campaigns for terms that do not rank', 'cascade', 'm3', 'perf', 'kian', 'todo', 'medium', 3),
    T('a2', 'Organic and paid search dashboard', 'cascade', 'm9', 'analytics', 'reyansh', 'in_progress', 'medium', 0),
    T('b1', 'Brand guidelines v2', 'brand', 'm7', 'brand', 'inaya', 'done', 'high', -13, {
      blocker: { text: 'The font licence needed legal approval.', raisedAt: at(-15, 10), raisedBy: 'inaya', category: 'Access', escalated: null, resolvedAt: at(-14, 10) }, blockedHours: 8 }),
    T('b4', 'Keyword research for services pages', 'brand', 'm8', 'seo', 'arohi', 'done', 'medium', -5),
    T('b5', 'Services page content', 'brand', 'm8', 'brand', 'inaya', 'in_progress', 'medium', 4),
    T('b2', 'Services page design', 'brand', 'm8', 'creative', 'kiara', 'in_review', 'medium', 5),
    T('b3', 'Build the services pages', 'brand', 'm8', 'web', 'yohaan', 'todo', 'medium', 8)
  ];

  const H = (id, deliverable, from, to, sender, receiver, expected, status, extra = {}) =>
    ({ id, deliverable, from, to, sender, receiver, expected: at(expected, 18), status, submittedAt: null, acceptedAt: null, changes: null, ...extra });
  const handoffs = [
    H('h2', 'Keyword overlap report', 'seo', 'perf', 'shaurya', 'tanmay', -2, 'submitted', { task: 'c5', milestone: 'm3', submittedAt: at(-3, 11),
      criteria: ['Terms where Cascade ranks on page one', 'Terms with no organic ranking', 'Cost per click for each term'] }),
    H('h3', 'Mobile page speed release', 'web', 'seo', 'rehan', 'advait', -1, 'changes', { task: 'o1', milestone: 'm5', submittedAt: at(-2, 16),
      changes: { reason: 'Mobile load time on the Powai page is still 4.1 seconds. It needs to be under 2.5 seconds.', by: 'advait', at: at(-1, 11) },
      criteria: ['Largest contentful paint under 2.5 seconds on mobile', 'Images compressed and lazy loaded', 'No layout shift above 0.1'] }),
    H('h7', 'Location page content', 'seo', 'web', 'zoya', 'rehan', -1, 'accepted', { task: 'o12', milestone: 'm5', submittedAt: at(-2, 12), acceptedAt: at(-1, 10),
      criteria: ['Title tag and meta description for each page', 'Headings follow the content brief', 'FAQs written for each location'] }),
    H('h6', 'Collection page content', 'seo', 'web', 'zoya', 'yohaan', 2, 'awaiting', { task: 'c4', milestone: 'm2',
      criteria: ['Title tag and meta description for each page', 'Headings follow the content brief', 'Internal links to related collections'] }),
    H('h4', 'Approved services page layouts', 'creative', 'web', 'kiara', 'rehan', 3, 'submitted', { task: 'b2', milestone: 'm8', submittedAt: ago(210),
      criteria: ['Desktop and mobile layouts', 'Space for the approved page content', 'Images under 200 KB'] }),
    H('h5', 'Organic search dashboard', 'analytics', 'seo', 'reyansh', 'ira', -5, 'accepted', { task: 'a1', milestone: 'm4', submittedAt: at(-5, 12), acceptedAt: at(-5, 17),
      criteria: ['Clicks and impressions by page group', 'Organic enquiries by location', 'Daily refresh'] })
  ];

  // "from" must be finished before "to" can finish. Keys are type:id.
  const E = (from, to) => ({ id: `${from}>${to}`, from, to });
  const dependencies = [
    E('t:o10', 't:o4'), E('t:o4', 't:o3'), E('t:o3', 't:o12'), E('t:o12', 'h:h7'), E('h:h7', 't:o5'), E('t:o1', 'h:h3'), E('h:h3', 't:o5'), E('t:o11', 't:o5'), E('t:o5', 'm:m5'),
    E('t:o2', 'm:m4'), E('t:a1', 'h:h5'), E('h:h5', 't:o7'), E('t:o7', 'm:m6'), E('t:o9', 't:o8'), E('t:o8', 'm:m6'), E('t:o6', 'm:m6'),
    E('t:c1', 't:c2'), E('t:c2', 't:c3'), E('t:c3', 't:c4'), E('t:c4', 'h:h6'), E('h:h6', 't:c7'), E('t:c7', 'm:m2'), E('t:a3', 'm:m2'),
    E('t:c5', 'h:h2'), E('h:h2', 't:c6'), E('t:c6', 'm:m3'), E('t:a2', 'm:m9'),
    E('t:b4', 't:b5'), E('t:b5', 't:b3'), E('t:b2', 'h:h4'), E('h:h4', 't:b3'), E('t:b3', 'm:m8'), E('t:b1', 'm:m7')
  ];

  let n = 0;
  const A = (when, actor, source, target, text, kind = 'update') => ({ id: `e${++n}`, at: when, actor, source, target, text, kind });
  const activity = [
    A(at(0, 2, 40), 'hannah', 'Gmail', 't:c2', 'Our merchandising team is reviewing the keyword map. I will confirm by tomorrow.'),
    A(at(0, 4, 5), 'hannah', 'Gmail', 'm:m9', 'Please show non-brand organic clicks separately in the monthly report.'),
    A(ago(22), 'tvisha', 'Slack', 't:c3', 'Three of the six collection briefs are ready. The rest need the approved keyword map.'),
    A(ago(41), 'advait', 'Jira', 't:o11', 'Added RealEstateListing schema to the Powai and Thane pages.'),
    A(ago(66), 'anaya', 'Google Sheets', 't:o6', 'Found eleven project pages that lost more than 30 percent of clicks since October.'),
    A(ago(88), 'reyansh', 'Google Sheets', 't:a2', 'Split brand and non-brand organic clicks in the Cascade dashboard.'),
    A(ago(112), 'tanmay', 'Slack', 'h:h2', 'I will review the keyword overlap report after the standup.'),
    A(ago(140), 'shaurya', 'Gmail', 't:c2', 'Sent Hannah a second reminder about the keyword map.'),
    A(ago(176), 'arohi', 'Google Sheets', 't:o7', 'Rankings for flats in Powai moved from position 14 to 8.'),
    A(ago(210), 'kiara', 'Jira', 'h:h4', 'Submitted the services page design for review.', 'submit'),
    A(ago(262), 'rehan', 'GitHub', 'h:h3', 'Started compressing hero images on the location pages.'),
    A(at(-1, 10), 'rehan', 'Jira', 'h:h7', 'Accepted the location page content.', 'accept'),
    A(at(-1, 11), 'advait', 'Jira', 'h:h3', 'Asked for changes because mobile load time is still 4.1 seconds.', 'changes'),
    A(at(-1, 12), 'tvisha', 'Jira', 't:o5', 'Marked SEO review and launch of the location pages as blocked.', 'block'),
    A(at(-1, 12, 10), 'tvisha', 'Slack', 't:o5', 'Content and schema are ready but the pages are too slow on mobile to launch.'),
    A(at(-1, 15), 'advait', 'Jira', 't:o2', 'Closed the crawl and indexation fixes.', 'close'),
    A(at(-1, 15, 5), 'ira', 'Jira', 'm:m4', 'Technical SEO audit delivered two days late.', 'milestone'),
    A(at(-1, 18), 'shaurya', 'Slack', 't:c2', 'Still no reply from Hannah. Briefs need the approved keyword map by tomorrow.'),
    A(at(-2, 11), 'shaurya', 'Jira', 't:c2', 'Marked Client sign-off on the keyword map as blocked.', 'block'),
    A(at(-2, 16), 'rehan', 'GitHub', 'h:h3', 'Merged pull request 311 with the page speed fixes.', 'submit'),
    A(at(-2, 15, 50), 'rehan', 'Jira', 't:o1', 'Moved Page speed and Core Web Vitals fixes to In review.'),
    A(at(-2, 12), 'zoya', 'Jira', 'h:h7', 'Sent the location page content to Web Development.', 'submit'),
    A(at(-3, 11), 'shaurya', 'Jira', 'h:h2', 'Sent the keyword overlap report to Performance Marketing.', 'submit'),
    A(at(-3, 11, 20), 'shaurya', 'Slack', 'h:h2', 'Forty two winter terms have no organic ranking yet. Tanmay please review.'),
    A(at(-4, 15), 'shaurya', 'Jira', 't:c1', 'Closed the winter collection keyword research.', 'close'),
    A(at(-4, 16), 'shaurya', 'Gmail', 't:c2', 'Sent the keyword map to Hannah for sign-off.'),
    A(ago(195), 'shaurya', 'Jira', 't:o9', 'Grouped January topics into five keyword clusters.'),
    A(at(-5, 17), 'ira', 'Jira', 'h:h5', 'Accepted the organic search dashboard.', 'accept'),
    A(at(-6, 10), 'reyansh', 'Jira', 't:a1', 'Resolved the blocker after the API quota was raised.', 'resolve'),
    A(at(-10, 15), 'alice', 'Gmail', 'm:m1', 'Cascade approved the SEO audit and benchmark.', 'milestone'),
    A(at(-13, 12), 'veronica', 'Jira', 'm:m7', 'Brand guidelines v2 delivered.', 'milestone')
  ];

  const comments = [
    { id: 'c1', target: 't:c2', author: 'alice', at: at(-1, 18, 30), text: 'If Hannah does not reply by tomorrow I will raise it on our weekly call.' },
    { id: 'c2', target: 'h:h3', author: 'rehan', at: at(-1, 13), text: 'Moving the hero images to WebP in today’s release window.' },
    { id: 'c3', target: 'h:h2', author: 'shaurya', at: at(-2, 10), text: 'The overlap report also lists terms where paid can pause because organic ranks first.' }
  ];

  const notifications = [
    { id: 'n1', at: at(-1, 11), to: 'elena', text: 'Advait asked for changes on the mobile page speed release.', target: 'h:h3', read: false },
    { id: 'n2', at: at(-1, 18), to: 'elena', text: 'Client sign-off on the keyword map is overdue.', target: 't:c2', read: false },
    { id: 'n3', at: ago(210), to: 'elena', text: 'Kiara submitted the services page design.', target: 'h:h4', read: true },
    { id: 'n4', at: at(-1, 15, 5), to: 'elena', text: 'Technical SEO audit was delivered two days late.', target: 'm:m4', read: true }
  ];

  const integrations = [
    { id: 'gworkspace', name: 'Google Workspace', parts: ['Gmail', 'Calendar', 'Drive', 'Sheets'], scope: 'Client email, calendars and shared sheets', connected: true, lastSync: ago(9) },
    { id: 'jira', name: 'Jira', parts: ['Issues', 'Boards'], scope: 'Boards for all seven teams', connected: true, lastSync: ago(5) },
    { id: 'slack', name: 'Slack', parts: ['Channels'], scope: 'Team and client channels', connected: true, lastSync: ago(3) },
    { id: 'github', name: 'GitHub', parts: ['Pull requests', 'Commits'], scope: 'Website repository', connected: true, lastSync: ago(4) }
  ];

  const schedule = [
    { id: 's1', at: at(0, 9, 30), end: at(0, 9, 45), title: 'Marketing standup', with: ['ira', 'alice', 'tanmay', 'rehan', 'reyansh'], where: 'Google Meet' },
    { id: 's2', at: at(0, 13, 0), end: at(0, 13, 30), title: 'Winter keyword map review', with: ['shaurya', 'tvisha'], where: 'Room 4B', item: 'p:cascade' },
    { id: 's3', at: at(0, 16, 0), end: at(0, 16, 45), title: 'Larkspur organic performance review', with: ['ira', 'arohi'], where: 'Google Meet', item: 'p:organic' },
    { id: 's4', at: at(0, 20, 30), end: at(0, 21, 0), title: 'Weekly call with Cascade', with: ['hannah', 'alice'], where: 'Zoom · 7:00 AM in Seattle', item: 'p:cascade' }
  ];
  const myTasks = [
    { id: 'mt1', title: 'Chase Hannah on the keyword map', due: at(0, 12, 0), item: 't:c2', done: false },
    { id: 'mt2', title: 'Review the collection page briefs', due: at(0, 14, 0), item: 't:c3', done: false },
    { id: 'mt3', title: 'Approve the January keyword clusters', due: at(0, 17, 0), item: 't:o9', done: false },
    { id: 'mt4', title: 'Send the weekly update to Cascade', due: at(0, 20, 0), done: false },
    { id: 'mt5', title: 'Review the brand guidelines', due: at(-1, 18, 0), done: true }
  ];

  return { schedule, myTasks, version: 9, seededAt: base.getTime(), company, departments, roles, users, projects, milestones, outcomes, tasks, handoffs, dependencies, activity, comments, notifications, integrations, actions: [], insights: [], me: 'elena' };
}
