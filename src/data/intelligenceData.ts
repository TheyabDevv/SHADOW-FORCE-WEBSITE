import { CriminalProfile, DivisionItem } from '../types';

export const SHADOW_FORCE_IDENTITY = {
  organization: 'SHADOW FORCE',
  motto: 'SILENT • OBEY • CONCEAL',
  city: 'DEEP TOWN',
  systemTitle: 'Classified Intelligence System',
  emblemUrl: '/assets/aistudio/7f730bbf4fce383419fc0a5fa90148de-Photoroom_d497639e.png',
} as const;

export const MISSION_STATEMENT_EXACT =
  'Our plan is to map out information across the state—to identify criminals and those who engage in corruption or illicit activities. We operate as an intelligence and covert unit, organized into several specialized divisions: the Raid Division, the Intelligence and Investigation Division, the Guard Division, and the Reconnaissance Division.';

export const DIVISIONS: DivisionItem[] = [
  {
    id: 'raid',
    number: '01',
    name: 'RAID DIVISION',
    icon: 'crosshair',
  },
  {
    id: 'intel',
    number: '02',
    name: 'INTELLIGENCE & INVESTIGATION DIVISION',
    icon: 'eye',
  },
  {
    id: 'guard',
    number: '03',
    name: 'GUARD DIVISION',
    icon: 'shield',
  },
  {
    id: 'recon',
    number: '04',
    name: 'RECONNAISSANCE DIVISION',
    icon: 'radar',
  },
];

export const CRIMINAL_PROFILES: CriminalProfile[] = [
  {
    id: 'profile-01',
    number: '01',
    title: 'Secret Explosion On a Unknown place at Los Santos?',
    image: '/assets/aistudio/0acc3df4-6874-45af-a725-644e475cba2a_0119cb6b.webp',
    imageAlt: 'Profile 01 investigation photograph submitted for review',
    primaryStatus: 'UNDER INVESTIGATION',
    secondaryStatus: 'UNVERIFIED INFORMATION',
    classificationNote:
      "In 1:30AM At 20/DEC/2026 , And they found Three Dead People without arms and head and we can't get there information",
  },
  {
    id: 'profile-02',
    number: '02',
    title: 'The Anonymous — We Trying To Get Any Information About Them',
    image: '/assets/aistudio/image_b00233ea.png',
    imageAlt: 'Profile 02 investigation photograph submitted for review',
    primaryStatus: 'INTELLIGENCE REPORT',
    secondaryStatus: 'UNDER INVESTIGATION',
    classificationNote:
      'Active information-gathering theory. Identity and organizational links remain unverified.',
  },
  {
    id: 'profile-03',
    number: '03',
    title: 'A Guy On Social Media?',
    image: '/assets/aistudio/image_91f50a03.png',
    imageAlt: 'Profile 03 investigation photograph submitted for review',
    primaryStatus: 'PENDING VERIFICATION',
    secondaryStatus: 'UNVERIFIED INFORMATION',
    classificationNote:
      'He Look like a someone from A Mafia or The Anonymous and he write on the post a Real Mafia ?',
  },
  {
    id: 'profile-04',
    number: '04',
    title: 'The Anonymous Have Secrets Member From The EMS and LSPD and Prisoners',
    image: '/assets/aistudio/image_7aa005f1.png',
    imageAlt: 'Profile 04 investigation photograph submitted for review',
    primaryStatus: 'UNVERIFIED INFORMATION',
    secondaryStatus: 'INTELLIGENCE REPORT',
    classificationNote:
      'Unverified intelligence lead requiring independent corroboration across agencies.',
  },
  {
    id: 'profile-05',
    number: '05',
    title: 'The Room Where A Citizen Got Kidnapped From Anonymous ?',
    image: '/assets/aistudio/image_8cf1c243.png',
    imageAlt: 'Profile 05 sketch of the reported 2x2 room',
    primaryStatus: 'UNDER INVESTIGATION',
    secondaryStatus: 'UNVERIFIED INFORMATION',
    classificationNote:
      '2x2 Room : We Got call that someone was saying that he was dying in 2x2 Room and he describe the room and he get silent and dead',
    attachments: [
      {
        id: 'building-image',
        label: 'The Building Image',
        image: '/assets/aistudio/image_7e5aff39.png',
        imageAlt: 'The Building Image attached to Profile 05',
      },
    ],
  },
];
