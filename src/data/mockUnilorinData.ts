import type { CampusItem } from '../types/unipulse';

export const UNILORIN_PRESET_LOCATIONS: Array<{
  locationName: string;
  zone: string;
}> = [
  { locationName: 'LT 1 (Faculty of CIS)', zone: 'Faculty of CIS' },
  { locationName: 'NLH (New Lecture Hall)', zone: 'Main Campus' },
  { locationName: 'ETF Hall', zone: 'Faculty of Engineering' },
  { locationName: 'Auditorium Basement Hall', zone: 'Main Auditorium' },
  { locationName: 'CIS Software Lab 2', zone: 'Faculty of CIS' },
  { locationName: 'CBT Centre Lab B', zone: 'CBT Complex' },
  { locationName: 'Engineering Central Workshop', zone: 'Faculty of Engineering' },
  { locationName: 'Faculty of Life Sciences Power Feeder', zone: 'Life Sciences' },
  { locationName: 'Sanusi / Main Campus Borehole Pump', zone: 'Student Hostels' },
  { locationName: 'Unilorin Main Library Wi-Fi (2nd Floor)', zone: 'Main Library' },
  { locationName: 'Faculty of Arts LT 3', zone: 'Faculty of Arts' },
  { locationName: 'College of Health Sciences (COHS) Hall A', zone: 'Mini Campus' },
];

function minutesAgo(minutes: number): string {
  return new Date(Date.now() - minutes * 60_000).toISOString();
}

export function createInitialMockData(): CampusItem[] {
  return [
    {
      id: 'unilorin-lt1',
      locationName: 'LT 1 (Faculty of CIS)',
      zone: 'Faculty of CIS',
      category: 'Lecture Hall',
      status: 'Available',
      note: 'Cleared after morning CSC 301 lecture; projector and fans working.',
      reportedBy: 'Class Rep (300L CS)',
      updatedAt: minutesAgo(8),
    },
    {
      id: 'unilorin-nlh',
      locationName: 'NLH (New Lecture Hall)',
      zone: 'Main Campus',
      category: 'Lecture Hall',
      status: 'In Session',
      note: 'GST 211 general class currently ongoing until 4:00 PM.',
      reportedBy: 'Dr. A. Suleiman',
      updatedAt: minutesAgo(14),
    },
    {
      id: 'unilorin-etf',
      locationName: 'ETF Hall',
      zone: 'Faculty of Engineering',
      category: 'Lecture Hall',
      status: 'Fault Reported',
      note: 'Main PA microphone system and left-wing sockets have no output.',
      reportedBy: 'Engineering Class Rep',
      updatedAt: minutesAgo(23),
    },
    {
      id: 'unilorin-cis-lab2',
      locationName: 'CIS Software Lab 2',
      zone: 'Faculty of CIS',
      category: 'Lab',
      status: 'Available',
      note: '42 workstations online; open for afternoon practical prep.',
      reportedBy: 'Lab Technologist',
      updatedAt: minutesAgo(19),
    },
    {
      id: 'unilorin-eng-workshop',
      locationName: 'Engineering Central Workshop',
      zone: 'Faculty of Engineering',
      category: 'Lab',
      status: 'In Progress',
      note: 'Maintenance team replacing tripped 3-phase breaker on bench 4.',
      reportedBy: 'Campus Works Unit',
      updatedAt: minutesAgo(35),
    },
    {
      id: 'unilorin-life-power',
      locationName: 'Faculty of Life Sciences Power Feeder',
      zone: 'Life Sciences',
      category: 'Power',
      status: 'Fault Reported',
      note: 'Block B labs switched off after feeder fluctuation at 2:10 PM.',
      reportedBy: 'Lab Coordinator',
      updatedAt: minutesAgo(42),
    },
    {
      id: 'unilorin-water-sanusi',
      locationName: 'Sanusi / Main Campus Borehole Pump',
      zone: 'Student Hostels',
      category: 'Water',
      status: 'In Progress',
      note: 'Technician on site inspecting pressure valve; temporary supply on tap 2.',
      reportedBy: 'Maintenance Team',
      updatedAt: minutesAgo(51),
    },
    {
      id: 'unilorin-lib-wifi',
      locationName: 'Unilorin Main Library Wi-Fi (2nd Floor)',
      zone: 'Main Library',
      category: 'Wi-Fi',
      status: 'Resolved',
      note: 'COMSIT restarted floor access point; Eduroam & campus portal stable.',
      reportedBy: 'COMSIT Support',
      updatedAt: minutesAgo(64),
    },
    {
      id: 'unilorin-cbt-b',
      locationName: 'CBT Centre Lab B',
      zone: 'CBT Complex',
      category: 'Lab',
      status: 'In Session',
      note: 'Continuous assessment batch 2 in progress; quiet zone active.',
      reportedBy: 'CBT Coordinator',
      updatedAt: minutesAgo(12),
    },
  ];
}
