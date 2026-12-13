import type { HardwareSpecimen, HardwareTaxonomyGroup } from '../types/hardware';

export const DEMO_SPECIMENS: HardwareSpecimen[] = [
  {
    id: 'gpu-rtx-4070-ti',
    presetLabel: 'Discrete GPU',
    presetSubtitle: 'Verified Flagship',
    category: 'Internal Component',
    subCategory: 'Discrete Graphics Card',
    verificationStatus: 'verified',
    verificationSummary: 'Verified demonstration specimen · Optical shroud marking matched',
    manufacturer: 'NVIDIA Corporation',
    model: 'GeForce RTX 4070 Ti (Dual-Fan Reference Design)',
    partNumber: 'PG141-SKU331',
    summary:
      'Desktop PCIe 4.0 graphics accelerator built on the Ada Lovelace AD104 architecture. Identified visually from the top shroud typography, dual axial-tech fan layout, 16-pin 12VHPWR power header, and four-port rear display bracket.',
    image: {
      src: '/src/assets/images/gpu_specimen_1797072474475.jpg',
      alt: 'Studio photograph of a matte black and brushed titanium dual-fan discrete graphics card showing RTX 4070 Ti shroud markings and PCIe edge connector',
      fileName: 'specimen_gpu_rtx4070ti.jpg',
      resolution: '1600 × 1200 px',
      captureMethodLabel: 'Demonstration Studio Photo',
      framingNote: 'Three-quarter oblique view · PCIe x16 finger & power header visible',
    },
    specifications: [
      { id: 'arch', label: 'GPU Architecture', value: 'Ada Lovelace (AD104)', verified: true },
      { id: 'vram', label: 'Memory Configuration', value: '12', unit: 'GB GDDR6X', verified: true },
      { id: 'bus-width', label: 'Memory Bus Width', value: '192', unit: 'bit', verified: true },
      { id: 'interface', label: 'Host Bus Interface', value: 'PCIe 4.0 x16', verified: true },
      { id: 'boost-clock', label: 'Reference Boost Clock', value: '2610', unit: 'MHz', verified: true },
      { id: 'tdp', label: 'Total Graphics Power', value: '285', unit: 'W', verified: true },
      { id: 'power-conn', label: 'Auxiliary Power Input', value: '1× 16-pin (12VHPWR)', verified: true },
      { id: 'slot-width', label: 'Physical Form Factor', value: '2.5-Slot Dual Axial', verified: true },
    ],
    portsAndConnectivity: [
      { name: 'DisplayPort 1.4a', quantity: '3×', detail: 'Up to 4K 240Hz DSC' },
      { name: 'HDMI 2.1a', quantity: '1×', detail: 'Up to 8K 60Hz HDR' },
      { name: 'PCIe Edge Connector', quantity: '1×', detail: '16-lane Gen 4 host slot' },
    ],
    compatibilityNotes: [
      'Requires minimum 700 W ATX power supply with native 12VHPWR cable or dual 8-pin adapter.',
      'Confirm chassis GPU clearance and dual-slot bracket height prior to installation.',
    ],
    sourceReferences: [
      {
        title: 'NVIDIA Ada Lovelace Architecture Specification',
        authority: 'Manufacturer Technical Brief',
        matchStatus: 'Matched',
      },
      {
        title: 'PCI-SIG PCIe 4.0 Mechanical & Electrical Standard',
        authority: 'Standards Registry',
        matchStatus: 'Matched',
      },
    ],
    threeDAsset: {
      available: true,
      modelName: 'RTX-4070Ti-Shroud-Assembly',
      assetFormat: 'GLB / glTF 2.0 (Staged)',
      geometrySummary: '2.5-slot dual-fan chassis · 304 × 137 × 50 mm reference envelope',
    },
  },
  {
    id: 'mobo-b650e-am5',
    presetLabel: 'Motherboard',
    presetSubtitle: 'Verified ATX',
    category: 'Internal Component',
    subCategory: 'Desktop Motherboard',
    verificationStatus: 'verified',
    verificationSummary: 'Verified demonstration specimen · Socket & chipset markings matched',
    manufacturer: 'ASUS',
    model: 'ROG Strix B650E-F Gaming WiFi (AM5)',
    partNumber: '90MB1BQ0-M0AAY0',
    summary:
      'Standard ATX desktop system board built for Socket AM5 processors. Visual inspection confirms the LGA-1718 retention bracket, four DDR5 DIMM channels, reinforced primary PCIe x16 expansion slot, and integrated VRM heatsinks.',
    image: {
      src: '/src/assets/images/motherboard_specimen_1797072475813.jpg',
      alt: 'Overhead studio photograph of a matte black ATX motherboard showing AM5 CPU socket, four memory slots, brushed aluminum heatsinks, and PCIe slots',
      fileName: 'specimen_mobo_am5_atx.jpg',
      resolution: '1600 × 1200 px',
      captureMethodLabel: 'Demonstration Studio Photo',
      framingNote: 'Overhead flat-lay view · Socket AM5 label & DIMM topology visible',
    },
    specifications: [
      { id: 'socket', label: 'CPU Socket', value: 'Socket AM5 (LGA 1718)', verified: true },
      { id: 'chipset', label: 'Core Logic Chipset', value: 'AMD B650E', verified: true },
      { id: 'form-factor', label: 'Board Form Factor', value: 'ATX (305 × 244 mm)', verified: true },
      { id: 'memory', label: 'System Memory Support', value: '4× DDR5 DIMM', unit: 'Dual-Channel', verified: true },
      { id: 'pcie-primary', label: 'Primary Expansion Slot', value: '1× PCIe 5.0 x16', verified: true },
      { id: 'm2-slots', label: 'NVMe Storage Slots', value: '3× M.2 Key-M', verified: true },
      { id: 'lan', label: 'Integrated Ethernet', value: '2.5', unit: 'GbE RJ-45', verified: true },
      { id: 'bios-rom', label: 'Firmware Storage', value: '256', unit: 'Mb SPI Flash', verified: true },
    ],
    portsAndConnectivity: [
      { name: 'PCIe x16 Slots', quantity: '2×', detail: '1× Gen 5 x16 (CPU), 1× Gen 4 x16 (x4 mode)' },
      { name: 'SATA 6 Gb/s', quantity: '4×', detail: 'Right-angle edge connectors' },
      { name: 'Rear I/O Shield', quantity: 'Integrated', detail: 'USB-C, USB-A, DisplayPort, HDMI, 2.5G LAN, Audio' },
    ],
    compatibilityNotes: [
      'Compatible exclusively with DDR5 memory modules; DDR4 modules are mechanically keyed differently.',
      'Supports AMD Ryzen 7000, 8000, and 9000 series desktop processors depending on BIOS revision.',
    ],
    sourceReferences: [
      {
        title: 'ASUS B650E-F Hardware Reference Manual',
        authority: 'Manufacturer Datasheet',
        matchStatus: 'Matched',
      },
      {
        title: 'AMD Socket AM5 Platform Mechanical Guide',
        authority: 'Chipset Vendor Spec',
        matchStatus: 'Matched',
      },
    ],
    threeDAsset: {
      available: true,
      modelName: 'AM5-ATX-Board-Layout',
      assetFormat: 'GLB / glTF 2.0 (Staged)',
      geometrySummary: 'Standard ATX footprint · 305 × 244 mm PCB with heatsink heights',
    },
  },
  {
    id: 'nic-unverified-sfp',
    presetLabel: 'Unverified NIC',
    presetSubtitle: 'Partial Evidence',
    category: 'Networking Hardware',
    subCategory: 'PCIe Network Interface Card',
    verificationStatus: 'unverified',
    verificationSummary: 'Unverified demonstration specimen · Manufacturer & exact SKU unconfirmed',
    manufacturer: null,
    model: 'Dual-Port SFP+ PCIe Expansion Adapter (Unverified)',
    partNumber: 'PCB REV A1 · SN 100412B (Unconfirmed)',
    summary:
      'Observed as a low-profile or standard-bracket PCIe x8 expansion card featuring two SFP+ optical transceiver cages and an anodized aluminum controller heatsink. No OEM brand mark is visible; heatsink obscures the primary network controller die marking.',
    uncertaintyNote:
      'Exact manufacturer and firmware compatibility cannot be confirmed from this angle alone. Removing or angling away from the controller heatsink, or capturing the rear barcode label, is recommended before attributing a specific OEM SKU.',
    image: {
      src: '/src/assets/images/nic_specimen_1797072477937.jpg',
      alt: 'Studio inspection photograph of an unlabeled green-PCB dual-port SFP+ PCIe network card with silver bracket and black heatsink obscuring the main controller chip',
      fileName: 'specimen_nic_unlabeled.jpg',
      resolution: '1600 × 1200 px',
      captureMethodLabel: 'Demonstration Studio Photo',
      framingNote: 'Inspection angle · PCB revision label visible, controller IC obscured',
    },
    specifications: [
      { id: 'bus', label: 'Host Interface', value: 'PCIe x8 Edge Connector', verified: true },
      { id: 'cages', label: 'Transceiver Cages', value: '2× SFP+ Cage', verified: true },
      { id: 'link-rate', label: 'Estimated Link Speed', value: '10 GbE / port', verified: false },
      { id: 'oem', label: 'OEM Vendor / Brand', value: null, verified: false },
      { id: 'controller', label: 'Controller ASIC', value: null, verified: false },
      { id: 'transceiver', label: 'Optics / DAC Compliance', value: 'SFP+ / MSA (Inferred)', verified: false },
      { id: 'pcie-gen', label: 'PCIe Link Generation', value: null, verified: false },
      { id: 'power-draw', label: 'Typical Power Draw', value: null, verified: false },
    ],
    portsAndConnectivity: [
      { name: 'SFP+ Cage', quantity: '2×', detail: 'Optical transceiver or Twinax DAC bay (transceivers absent)' },
      { name: 'PCIe x8 Finger', quantity: '1×', detail: 'Requires x8 or x16 mechanical host slot' },
      { name: 'Debug Pin Header', quantity: '1×', detail: 'Unlabeled 2×7 diagnostic header on top edge' },
    ],
    compatibilityNotes: [
      'Driver and operating system support depend on the unverified controller ASIC beneath the heatsink.',
      'Check vendor SFP+ transceiver lock-in requirements once OEM identity is confirmed.',
    ],
    sourceReferences: [
      {
        title: 'SFF-8431 SFP+ Electrical & Mechanical Specification',
        authority: 'Visible Cage Geometry',
        matchStatus: 'Partial',
      },
      {
        title: 'OEM Hardware SKU & FCC ID Lookup',
        authority: 'External Catalog',
        matchStatus: 'Unavailable',
      },
    ],
    threeDAsset: {
      available: false,
      modelName: 'Generic-PCIe-SFP-Placeholder',
      assetFormat: null,
      geometrySummary: null,
      unavailableReason:
        'Verified 3D CAD geometry is unavailable until the exact OEM board model is confirmed.',
    },
  },
];

export const SUPPORTED_TAXONOMY: HardwareTaxonomyGroup[] = [
  {
    id: 'internal-components',
    title: 'Internal Components',
    description:
      'Core compute, memory, storage, and power subsystems identified via PCB silkscreen, socket geometry, and cooler shrouds.',
    examples: ['CPUs & Sockets', 'Discrete GPUs', 'Motherboards', 'DDR4/DDR5 RAM & ROM', 'NVMe SSDs & HDDs', 'PSUs & Coolers'],
  },
  {
    id: 'peripherals',
    title: 'Computer Peripherals',
    description:
      'External input, output, imaging, and acoustic desktop devices matched by chassis industrial design and rating plates.',
    examples: ['Monitors', 'Keyboards & Mice', 'Printers & Scanners', 'Webcams', 'Microphones', 'Speakers & Projectors'],
  },
  {
    id: 'networking',
    title: 'Networking & Connectivity',
    description:
      'Wired and wireless infrastructure gear classified by port density, transceiver cages, antennas, and connector keying.',
    examples: ['Routers & Switches', 'PCIe Network Cards', 'Modems & Gateways', 'SFP / RJ-45 Modules', 'Cables & Adapters'],
  },
  {
    id: 'compatible-electronics',
    title: 'Compatible Electronics',
    description:
      'Docking stations, capture interfaces, external storage enclosures, and embedded boards with identifiable markings.',
    examples: ['Thunderbolt Docks', 'USB Hubs', 'Capture Cards', 'Single-Board Computers', 'RAID Enclosures'],
  },
];
