import heroCivicImg from '../assets/images/hero_civic_infrastructure_1794560008980.jpg';
import potholeImg from '../assets/images/issue_pothole_road_1794560009085.jpg';
import streetlightImg from '../assets/images/issue_streetlight_out_1794560009286.jpg';
import drainageImg from '../assets/images/issue_drainage_flood_1794560010155.jpg';
import parkBenchImg from '../assets/images/issue_park_bench_1794560010574.jpg';

export const HERO_IMAGE = heroCivicImg;

export const ISSUE_CATEGORIES = [
  'Roadways',
  'Street Lighting',
  'Storm Drainage',
  'Parks & Public Space',
  'Traffic & Signals',
];

export const ISSUE_STATUSES = [
  'Reported',
  'In Review',
  'Dispatched',
  'Resolved',
];

export const ISSUE_PRIORITIES = ['Critical', 'High', 'Medium', 'Low'];

export const DISTRICTS = [
  'District 1 — Civic Center',
  'District 2 — Northgate',
  'District 3 — Harborfront',
  'District 4 — Elmwood',
  'District 5 — Eastside Commons',
  'District 6 — Westridge',
];

export const MUNICIPAL_CREWS = [
  'Unassigned',
  'Roadway Crew Alpha',
  'Electrical Unit 02',
  'Stormwater Ops',
  'Parks & Grounds Team',
  'Traffic Signal Engineering',
];

export const SAMPLE_PHOTO_PRESETS = [
  { label: 'Asphalt Roadway Damage', url: potholeImg },
  { label: 'Unlit Streetlamp Pole', url: streetlightImg },
  { label: 'Blocked Storm Drain', url: drainageImg },
  { label: 'Damaged Park Bench', url: parkBenchImg },
];

export const INITIAL_SAMPLE_ISSUES = [
  {
    id: 'SF-2048',
    title: 'Deep asphalt pothole encroaching on Elm St crosswalk',
    category: 'Roadways',
    status: 'Dispatched',
    priority: 'Critical',
    district: 'District 4 — Elmwood',
    address: '412 Elm St & 9th Ave',
    coordinates: { x: 64, y: 42 },
    reportedAt: '2026-11-12T14:20:00',
    reportedRelative: '2 hours ago',
    reporterName: 'Maya Lin',
    assignedCrew: 'Roadway Crew Alpha',
    slaHours: 24,
    upvotes: 47,
    upvotedByUser: false,
    imageUrl: potholeImg,
    description:
      'A roughly 18-inch wide asphalt depression has fractured along the eastbound curb cut next to the pedestrian crosswalk. Passing buses and delivery trucks are striking the edge, causing loose aggregate to scatter onto the sidewalk.',
    timeline: [
      {
        stage: 'Reported',
        timestamp: 'Nov 12, 09:15',
        actor: 'Citizen Intake (Maya Lin)',
        note: 'Submitted with street-level photo and intersection coordinates.',
      },
      {
        stage: 'In Review',
        timestamp: 'Nov 12, 10:02',
        actor: 'Dispatch Desk',
        note: 'Verified proximity to transit corridor; escalated to Critical priority.',
      },
      {
        stage: 'Dispatched',
        timestamp: 'Nov 12, 13:40',
        actor: 'Public Works Supervisor',
        note: 'Assigned Roadway Crew Alpha for cold-patch stabilization and milling.',
      },
    ],
    comments: [
      {
        id: 'c-1',
        author: 'Daniel Okafor',
        role: 'Neighborhood Resident',
        timestamp: '1 hour ago',
        text: 'Confirmed this morning—water is pooling inside the cavity and hiding the depth from cyclists.',
      },
      {
        id: 'c-2',
        author: 'Roadway Crew Alpha',
        role: 'Municipal Field Unit',
        timestamp: '35 mins ago',
        text: 'Barricade cones placed at the curb corner. Hot-mix asphalt patch scheduled for 06:30 tomorrow.',
      },
    ],
  },
  {
    id: 'SF-2047',
    title: 'Three consecutive streetlamps dark along Harbor Bridge approach',
    category: 'Street Lighting',
    status: 'In Review',
    priority: 'High',
    district: 'District 3 — Harborfront',
    address: 'Harbor Parkway & Pier 4',
    coordinates: { x: 28, y: 66 },
    reportedAt: '2026-11-12T06:45:00',
    reportedRelative: '6 hours ago',
    reporterName: 'Arjun Mehta',
    assignedCrew: 'Electrical Unit 02',
    slaHours: 48,
    upvotes: 34,
    upvotedByUser: true,
    imageUrl: streetlightImg,
    description:
      'Poles #HB-14 through #HB-16 along the pedestrian promenade remain completely unlit after dusk, leaving a 120-meter blind stretch between the bus stop and crosswalk.',
    timeline: [
      {
        stage: 'Reported',
        timestamp: 'Nov 12, 06:45',
        actor: 'Citizen Intake (Arjun Mehta)',
        note: 'Logged evening visibility hazard with dusk photograph.',
      },
      {
        stage: 'In Review',
        timestamp: 'Nov 12, 08:30',
        actor: 'Electrical Grid Triage',
        note: 'Relay circuit check queued for Poles HB-14 to HB-16.',
      },
    ],
    comments: [
      {
        id: 'c-3',
        author: 'Claire Bennett',
        role: 'Commuter',
        timestamp: '4 hours ago',
        text: 'Pole HB-15 flickered briefly at 18:10 before cutting out completely.',
      },
    ],
  },
  {
    id: 'SF-2046',
    title: 'Clogged storm drain grate causing standing curb flood',
    category: 'Storm Drainage',
    status: 'Dispatched',
    priority: 'High',
    district: 'District 2 — Northgate',
    address: '1180 Northgate Blvd',
    coordinates: { x: 46, y: 24 },
    reportedAt: '2026-11-11T17:10:00',
    reportedRelative: '1 day ago',
    reporterName: 'Hannah Kowalski',
    assignedCrew: 'Stormwater Ops',
    slaHours: 24,
    upvotes: 29,
    upvotedByUser: false,
    imageUrl: drainageImg,
    description:
      'Compacted autumn foliage and silt have sealed the cast-iron catch basin at the low point of Northgate Blvd. Rainwater is backing up across the bike lane and splashing pedestrians.',
    timeline: [
      {
        stage: 'Reported',
        timestamp: 'Nov 11, 17:10',
        actor: 'Citizen Intake (Hannah Kowalski)',
        note: 'Flooding reported after afternoon rainfall.',
      },
      {
        stage: 'In Review',
        timestamp: 'Nov 11, 18:05',
        actor: 'Stormwater Desk',
        note: 'Matched to seasonal catch-basin clearing route #N-04.',
      },
      {
        stage: 'Dispatched',
        timestamp: 'Nov 12, 07:45',
        actor: 'Stormwater Ops',
        note: 'Vacuum truck crew assigned for grate clearing and line jetting.',
      },
    ],
    comments: [
      {
        id: 'c-4',
        author: 'Hannah Kowalski',
        role: 'Reporter',
        timestamp: '19 hours ago',
        text: 'Thanks for the quick triage—water is about 4 inches deep at the curb.',
      },
    ],
  },
  {
    id: 'SF-2045',
    title: 'Splintered timber slat on Central Commons trail bench',
    category: 'Parks & Public Space',
    status: 'Reported',
    priority: 'Medium',
    district: 'District 5 — Eastside Commons',
    address: 'Eastside Commons Loop, West Lawn',
    coordinates: { x: 78, y: 58 },
    reportedAt: '2026-11-11T11:30:00',
    reportedRelative: '1 day ago',
    reporterName: 'Samuel Park',
    assignedCrew: 'Unassigned',
    slaHours: 72,
    upvotes: 16,
    upvotedByUser: false,
    imageUrl: parkBenchImg,
    description:
      'The upper backrest timber slat on bench #EC-09 has snapped near the cast-iron bracket, leaving exposed rusted bolts and jagged wood edges along the main walking loop.',
    timeline: [
      {
        stage: 'Reported',
        timestamp: 'Nov 11, 11:30',
        actor: 'Citizen Intake (Samuel Park)',
        note: 'Logged public park seating repair request with daylight photo.',
      },
    ],
    comments: [],
  },
  {
    id: 'SF-2044',
    title: 'Pedestrian signal countdown stuck on Civic Boulevard crossing',
    category: 'Traffic & Signals',
    status: 'Resolved',
    priority: 'High',
    district: 'District 1 — Civic Center',
    address: 'Civic Blvd & Market Plaza',
    coordinates: { x: 50, y: 50 },
    reportedAt: '2026-11-10T08:15:00',
    reportedRelative: '2 days ago',
    reporterName: 'Elena Rostova',
    assignedCrew: 'Traffic Signal Engineering',
    slaHours: 12,
    upvotes: 62,
    upvotedByUser: true,
    imageUrl: '',
    description:
      'Northbound pedestrian walk indicator remained frozen on flashing hand while vehicular green cycles continued normally, creating confusion during morning transit rush.',
    timeline: [
      {
        stage: 'Reported',
        timestamp: 'Nov 10, 08:15',
        actor: 'Citizen Intake (Elena Rostova)',
        note: 'Flagged signal phase fault at Civic Blvd & Market Plaza.',
      },
      {
        stage: 'In Review',
        timestamp: 'Nov 10, 08:28',
        actor: 'Traffic Operations Center',
        note: 'Remote controller telemetry confirmed cabinet relay fault.',
      },
      {
        stage: 'Dispatched',
        timestamp: 'Nov 10, 09:05',
        actor: 'Traffic Signal Engineering',
        note: 'Technician dispatched to intersection control cabinet.',
      },
      {
        stage: 'Resolved',
        timestamp: 'Nov 10, 11:40',
        actor: 'Traffic Signal Engineering',
        note: 'Replaced faulty pedestrian load switch and verified 3 full cycles.',
      },
    ],
    comments: [
      {
        id: 'c-5',
        author: 'Elena Rostova',
        role: 'Reporter',
        timestamp: '2 days ago',
        text: 'Confirmed working normally during the 17:00 commute. Thank you!',
      },
    ],
  },
  {
    id: 'SF-2043',
    title: 'Heaved concrete sidewalk slab creating 2-inch trip lip',
    category: 'Roadways',
    status: 'In Review',
    priority: 'Medium',
    district: 'District 6 — Westridge',
    address: '204 Cedar Ridge Lane',
    coordinates: { x: 18, y: 34 },
    reportedAt: '2026-11-09T15:50:00',
    reportedRelative: '3 days ago',
    reporterName: 'Marcus Vance',
    assignedCrew: 'Roadway Crew Alpha',
    slaHours: 72,
    upvotes: 21,
    upvotedByUser: false,
    imageUrl: '',
    description:
      'Tree root uplift near elementary school approach has raised two sidewalk panels by roughly two inches, obstructing wheelchair and stroller passage.',
    timeline: [
      {
        stage: 'Reported',
        timestamp: 'Nov 9, 15:50',
        actor: 'Citizen Intake (Marcus Vance)',
        note: 'ADA accessibility hazard logged near school crosswalk.',
      },
      {
        stage: 'In Review',
        timestamp: 'Nov 10, 10:15',
        actor: 'Sidewalk Inspection Team',
        note: 'Site measurement scheduled to determine grinding vs. slab replacement.',
      },
    ],
    comments: [],
  },
  {
    id: 'SF-2042',
    title: 'Dark pedestrian underpass lamp near Northgate Transit Station',
    category: 'Street Lighting',
    status: 'Resolved',
    priority: 'Medium',
    district: 'District 2 — Northgate',
    address: 'Northgate Station Underpass East',
    coordinates: { x: 56, y: 18 },
    reportedAt: '2026-11-08T19:40:00',
    reportedRelative: '4 days ago',
    reporterName: 'Priya Nair',
    assignedCrew: 'Electrical Unit 02',
    slaHours: 48,
    upvotes: 38,
    upvotedByUser: false,
    imageUrl: '',
    description:
      'Overhead LED luminaire inside the eastern underpass stairwell had failed, leaving stairs dim after 18:00.',
    timeline: [
      {
        stage: 'Reported',
        timestamp: 'Nov 8, 19:40',
        actor: 'Citizen Intake (Priya Nair)',
        note: 'Underpass luminaire outage submitted.',
      },
      {
        stage: 'Dispatched',
        timestamp: 'Nov 9, 08:30',
        actor: 'Electrical Unit 02',
        note: 'Replacement driver module issued from depot.',
      },
      {
        stage: 'Resolved',
        timestamp: 'Nov 9, 14:15',
        actor: 'Electrical Unit 02',
        note: 'Installed new LED fixture and verified dusk photocell trigger.',
      },
    ],
    comments: [],
  },
  {
    id: 'SF-2041',
    title: 'Blocked culvert inlet behind Westridge Recreation Field',
    category: 'Storm Drainage',
    status: 'Reported',
    priority: 'Low',
    district: 'District 6 — Westridge',
    address: 'Westridge Park Service Road',
    coordinates: { x: 24, y: 48 },
    reportedAt: '2026-11-08T10:05:00',
    reportedRelative: '4 days ago',
    reporterName: 'Nadia Al-Mansoor',
    assignedCrew: 'Unassigned',
    slaHours: 96,
    upvotes: 11,
    upvotedByUser: false,
    imageUrl: '',
    description:
      'Branches and gravel runoff are partially obstructing the drainage culvert behind the softball perimeter fence.',
    timeline: [
      {
        stage: 'Reported',
        timestamp: 'Nov 8, 10:05',
        actor: 'Citizen Intake (Nadia Al-Mansoor)',
        note: 'Routine drainage clearing request logged.',
      },
    ],
    comments: [],
  },
];
