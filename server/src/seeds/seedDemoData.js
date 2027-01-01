import { connectDB, disconnectDB } from '../config/db.js';
import { Notification } from '../models/Notification.js';
import { Project } from '../models/Project.js';
import { Task } from '../models/Task.js';
import { User } from '../models/User.js';
import { Workspace } from '../models/Workspace.js';

const DEMO_USERS = [
  {
    name: 'Aisha Roy',
    email: 'aisha@flowstate.dev',
    roleTitle: 'Product manager',
    avatarColor: '#ddd6fe',
    availability: 'Busy',
    capacity: 10,
    permission: 'Manager',
  },
  {
    name: 'Jamie Miller',
    email: 'jamie@flowstate.dev',
    roleTitle: 'Frontend developer',
    avatarColor: '#ffcf8b',
    availability: 'Free',
    capacity: 10,
    permission: 'Member',
  },
  {
    name: 'Theo Martin',
    email: 'theo@flowstate.dev',
    roleTitle: 'Marketing lead',
    avatarColor: '#bde6dc',
    availability: 'Free',
    capacity: 10,
    permission: 'Member',
  },
  {
    name: 'Nina Shah',
    email: 'nina@flowstate.dev',
    roleTitle: 'QA & Ops engineer',
    avatarColor: '#f7c8d7',
    availability: 'Away',
    capacity: 8,
    permission: 'Member',
  },
];

function addDays(days) {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() + days);
  return d;
}

async function ensureDemoUsers() {
  const created = [];
  for (const spec of DEMO_USERS) {
    let user = await User.findOne({ email: spec.email });
    if (!user) {
      user = await User.create({
        name: spec.name,
        email: spec.email,
        password: 'Password123!',
        roleTitle: spec.roleTitle,
        avatarColor: spec.avatarColor,
        availability: spec.availability,
        capacity: spec.capacity,
      });
    }
    created.push({ user, permission: spec.permission });
  }
  return created;
}

async function seedWorkspace(workspace, demoMembers) {
  // 1. Ensure team members exist in workspace
  const existingMemberIds = new Set(workspace.members.map((m) => m.user.toString()));
  for (const { user, permission } of demoMembers) {
    if (!existingMemberIds.has(user._id.toString())) {
      workspace.members.push({ user: user._id, permission });
    }
  }

  const ownerId = workspace.owner;
  const memberByEmail = Object.fromEntries(demoMembers.map((d) => [d.user.email, d.user]));
  const aisha = memberByEmail['aisha@flowstate.dev'];
  const jamie = memberByEmail['jamie@flowstate.dev'];
  const theo = memberByEmail['theo@flowstate.dev'];
  const nina = memberByEmail['nina@flowstate.dev'];

  // 2. Ensure 4 projects exist
  const projectSpecs = [
    {
      name: 'Website Redesign',
      tag: 'Design',
      color: '#7c3aed',
      status: 'Active',
      health: 'On track',
      dueDate: addDays(14),
      members: [ownerId, aisha._id, jamie._id],
    },
    {
      name: 'Mobile App v2',
      tag: 'Product',
      color: '#b9b2ff',
      status: 'Active',
      health: 'At risk',
      dueDate: addDays(8),
      members: [theo._id, aisha._id, nina._id],
    },
    {
      name: 'Q1 Campaign',
      tag: 'Marketing',
      color: '#ffcf8b',
      status: 'Active',
      health: 'On track',
      dueDate: addDays(10),
      members: [theo._id, jamie._id],
    },
    {
      name: 'Design System 2.0',
      tag: 'Engineering',
      color: '#bde6dc',
      status: 'Planning',
      health: 'On hold',
      dueDate: addDays(22),
      members: [ownerId, jamie._id],
    },
  ];

  const projectsByName = {};
  for (const spec of projectSpecs) {
    let project = await Project.findOne({ workspace: workspace._id, name: spec.name });
    if (!project) {
      project = await Project.create({
        workspace: workspace._id,
        createdBy: ownerId,
        ...spec,
      });
    }
    projectsByName[spec.name] = project;
  }

  // 3. Ensure tasks exist
  const taskSpecs = [
    {
      title: 'Create onboarding flow',
      description: 'Map and design the essential first-run experience across mobile and web.',
      project: projectsByName['Mobile App v2']._id,
      category: 'Design',
      status: 'To do',
      priority: 'High',
      assignee: aisha._id,
      dueDate: addDays(0),
      subtasks: [
        { text: 'Wireframe welcome steps', done: true },
        { text: 'Connect OAuth callback', done: false },
      ],
      attachments: [{ name: 'onboarding-wireframes.fig', size: '2.4 MB' }],
      comments: [{ author: aisha._id, text: 'Updated the mobile step transitions.' }],
    },
    {
      title: 'Review landing page copy',
      description: 'Review the revised homepage copy and hero CTA messaging with marketing.',
      project: projectsByName['Website Redesign']._id,
      category: 'Marketing',
      status: 'In progress',
      priority: 'Medium',
      assignee: jamie._id,
      dueDate: addDays(1),
      subtasks: [
        { text: 'Review hero CTA', done: true },
        { text: 'Update pricing FAQ', done: false },
      ],
      attachments: [{ name: 'copy-deck-v3.pdf', size: '840 KB' }],
      comments: [{ author: jamie._id, text: 'Ready for final sign-off.' }],
    },
    {
      title: 'Audit dark mode color tokens',
      description: 'Ensure surface contrast and semantic status pills meet accessibility targets.',
      project: projectsByName['Design System 2.0']._id,
      category: 'Engineering',
      status: 'In progress',
      priority: 'High',
      assignee: ownerId,
      dueDate: addDays(3),
      subtasks: [],
      attachments: [],
      comments: [],
    },
    {
      title: 'Prepare campaign assets',
      description: 'Final image, motion thumbnails, and social assets for approval.',
      project: projectsByName['Q1 Campaign']._id,
      category: 'Design',
      status: 'Review',
      priority: 'High',
      assignee: nina._id,
      dueDate: addDays(-2),
      subtasks: [{ text: 'Export social banners', done: true }],
      attachments: [{ name: 'q1-social-kit.zip', size: '14.2 MB' }],
      comments: [],
    },
    {
      title: 'Set up analytics events',
      description: 'Validate all product event names, schemas, and funnel properties.',
      project: projectsByName['Mobile App v2']._id,
      category: 'Engineering',
      status: 'Done',
      priority: 'Low',
      assignee: theo._id,
      dueDate: addDays(-4),
      subtasks: [{ text: 'Verify funnel tracking', done: true }],
      attachments: [],
      comments: [],
    },
  ];

  let nextNum = workspace.nextTicketNumber || 101;
  for (const spec of taskSpecs) {
    const existing = await Task.findOne({ workspace: workspace._id, title: spec.title });
    if (!existing) {
      await Task.create({
        workspace: workspace._id,
        ticketId: `FS-${nextNum}`,
        createdBy: ownerId,
        ...spec,
      });
      nextNum += 1;
    }
  }
  workspace.nextTicketNumber = nextNum;
  await workspace.save();

  // 4. Ensure notifications exist for workspace owner
  const notifSpecs = [
    {
      actor: aisha._id,
      title: 'Aisha Roy mentioned you in "Create onboarding flow"',
      projectName: 'Mobile App v2',
      type: 'Mentions',
      read: false,
    },
    {
      actor: jamie._id,
      title: 'Jamie Miller moved "Review landing page copy" to In progress',
      projectName: 'Website Redesign',
      type: 'Updates',
      read: false,
    },
    {
      actor: nina._id,
      title: 'Nina Shah uploaded campaign thumbnails to "Prepare campaign assets"',
      projectName: 'Q1 Campaign',
      type: 'Updates',
      read: false,
    },
    {
      actor: theo._id,
      title: 'Theo Martin completed "Set up analytics events"',
      projectName: 'Mobile App v2',
      type: 'Updates',
      read: true,
    },
  ];

  for (const spec of notifSpecs) {
    const existing = await Notification.findOne({
      workspace: workspace._id,
      recipient: ownerId,
      title: spec.title,
    });
    if (!existing) {
      await Notification.create({
        workspace: workspace._id,
        recipient: ownerId,
        ...spec,
      });
    }
  }
}

async function run() {
  await connectDB();
  const workspaces = await Workspace.find({});
  if (workspaces.length === 0) {
    console.log('No workspaces found. Register an account first, then re-run seed.');
    await disconnectDB();
    return;
  }

  const demoMembers = await ensureDemoUsers();
  for (const ws of workspaces) {
    await seedWorkspace(ws, demoMembers);
    console.log(`Seeded workspace "${ws.name}" (${ws._id})`);
  }

  await disconnectDB();
  console.log('Demo seed complete.');
}

run().catch(async (err) => {
  console.error('Seed failed:', err);
  await disconnectDB();
  process.exit(1);
});
