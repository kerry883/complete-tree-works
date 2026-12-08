import type { ImageMetadata } from 'astro';
import treeRemoval from '../assets/images/tree-removal-crane-dead-gum.webp';
import treePruning from '../assets/images/tree-pruning-large-gum-canopy.webp';
import landClearing from '../assets/images/land-clearing-excavator-trucks.webp';

export const business = {
  name: 'Complete Tree Works',
  legalName: 'Complete Tree Works',
  /** Name variations people search for — used in structured data for Google */
  alternateNames: [
    'Complete Tree Works NSW',
    'Complete Tree Work',
    'Complete Tree Work NSW',
    'Complete Tree Works Wilberforce',
    'Complete Tree Works Sydney',
  ],
  /** Paste the code from Google Search Console's "HTML tag" method here */
  googleSiteVerification: '',
  email: 'Completetreeworks@mail.com',
  serviceArea: 'Sydney Metropolitan Region and Central Coast',
  address: {
    street: 'PO Box 7225',
    locality: 'Wilberforce',
    region: 'NSW',
    postcode: '2756',
    country: 'AU',
  },
  geo: { lat: -33.551640299999995, lng: 150.8202485 },
  mapsUrl: 'https://maps.google.com/?cid=12939181655236432330',
  yearsExperience: 30,
  rating: { value: '5.0', count: 22 },
};

export const intro =
  'We are a family-owned and locally operated tree services company proudly servicing the Sydney Metropolitan Region and Central Coast. With over 30 years of industry experience, we have built a strong reputation for delivering reliable, professional, and high-quality tree care solutions.';

export const promise =
  'For your peace of mind, we are fully insured and committed to providing safe, efficient, and environmentally responsible services.';

export type Service = {
  slug: string;
  title: string;
  description: string;
  icon: string;
  image?: ImageMetadata;
  imageAlt?: string;
  imagePosition?: string;
};

export const services: Service[] = [
  {
    slug: 'tree-removal',
    title: 'Tree removal',
    description:
      'Safe, controlled removal of dead, dangerous or unwanted trees, including sectional dismantling and crane-assisted removals where space is tight.',
    icon: 'streamline:cut',
    image: treeRemoval,
    imageAlt: 'Arborist dismantling a dead gum tree with the help of a crane',
    imagePosition: '50% 45%',
  },
  {
    slug: 'tree-pruning',
    title: 'Tree pruning & canopy lifting',
    description:
      'Selective pruning to improve health, shape and clearance, lifting canopies away from roofs, driveways and structures.',
    icon: 'streamline:interface-edit-scissors-clipboard-copy-cut-paste-right-scissors',
    image: treePruning,
    imageAlt: 'Large gum tree with a spreading canopy over a suburban backyard',
    imagePosition: '50% 30%',
  },
  {
    slug: 'land-clearing',
    title: 'Land clearing',
    description:
      'Clearing overgrown blocks and backyards of trees, scrub and green waste, leaving the site tidy and ready for its next use.',
    icon: 'streamline:nature-ecology-rice-field-sun-rise-set-field-crop-produce-farm',
    image: landClearing,
    imageAlt: 'Tree work trucks and an excavator on a rural land clearing job',
    imagePosition: '50% 50%',
  },
  {
    slug: 'arborist-reports',
    title: 'Arborist reports',
    description:
      'Professional assessments of tree health and risk to support council applications, development and peace of mind.',
    icon: 'streamline:interface-file-clipboard-check-checkmark-edit-task-edition-checklist-check-success-clipboard-form',
  },
  {
    slug: 'stump-grinding',
    title: 'Stump grinding',
    description:
      'Grinding stumps below ground level so you can replant, lay turf or build without the trip hazard.',
    icon: 'streamline:interface-setting-cog-work-loading-cog-gear-settings-machine',
  },
  {
    slug: 'palm-trees',
    title: 'Palm tree specialist',
    description:
      'Palm cleaning, frond and seed pod removal, and complete palm removals carried out safely at any height.',
    icon: 'streamline:beach',
  },
  {
    slug: 'mulch-firewood',
    title: 'Mulch & firewood sales',
    description:
      'Garden mulch for your beds and firewood for the cooler months. Ask us about current availability.',
    icon: 'streamline:interface-content-fire-lit-flame-torch-trending',
  },
];

export const highlights = [
  { label: 'Free quotes', icon: 'streamline:business-handshake' },
  { label: 'Fully insured', icon: 'streamline:shield-2' },
  { label: 'Family owned & operated', icon: 'streamline:interface-user-multiple-close-geometric-human-multiple-person-up-user' },
  { label: 'Environmentally responsible', icon: 'streamline:nature-ecology-leaf-protect-environment-leaf-ecology-plant-plants-eco' },
];

export const reviews = [
  {
    name: 'Sue',
    text: 'Excellent work and very reasonable price. I highly recommend Jon and his team. They did a great job trimming back the branches of my Jacaranda tree and didn’t leave any mess behind.',
  },
  {
    name: 'Steven',
    text: 'Jon and his team are excellent at their job, well organised, professional and so easy to deal with. Would definitely recommend and use them again. Thanks Jon.',
  },
  {
    name: 'Vincent',
    text: 'Very good service, besides the tree removal, also helped to fix a lot of small stuff.',
  },
];

/** Opening hours, Sunday = 0. Times are 24h "HH:MM". */
export const hours: { day: string; short: string; open?: string; close?: string; label: string }[] = [
  { day: 'Sunday', short: 'Sun', label: 'Closed' },
  { day: 'Monday', short: 'Mon', open: '06:00', close: '17:00', label: '6:00 am – 5:00 pm' },
  { day: 'Tuesday', short: 'Tue', open: '06:00', close: '17:00', label: '6:00 am – 5:00 pm' },
  { day: 'Wednesday', short: 'Wed', open: '06:00', close: '17:00', label: '6:00 am – 5:00 pm' },
  { day: 'Thursday', short: 'Thu', open: '06:00', close: '17:00', label: '6:00 am – 5:00 pm' },
  { day: 'Friday', short: 'Fri', open: '06:00', close: '17:00', label: '6:00 am – 5:00 pm' },
  { day: 'Saturday', short: 'Sat', open: '09:00', close: '14:30', label: '9:00 am – 2:30 pm' },
];

export const nav = [
  { href: '#home', label: 'Home' },
  { href: '#about', label: 'About Us' },
  { href: '#services', label: 'Services' },
  { href: '#work', label: 'Our Work' },
  { href: '#contact', label: 'Contact Us' },
];
