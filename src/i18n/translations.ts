import type { AssemblyTier, FitType, MachiningTier, WorkshopNoteKey } from '../utils/iso286Engine';
import type { Iso2768Class } from '../utils/iso2768Engine';
import type { GaugeBlockErrorCode, GaugeBlockSeriesKey } from '../utils/gaugeBlockEngine';
import type { GdtFormType } from '../utils/gdtFormMath';
import type {
  ParallelKeyFitMode,
  SplineAssemblyClass,
  SplineCentering,
  SplineSeries,
} from '../utils/keysSplinesEngine';
import type {
  GearAccuracyGrade,
  GearBacklashClass,
} from '../utils/gearToleranceEngine';

export type Language = 'en' | 'vi';

export interface WorkshopNoteContent {
  title: string;
  application: string;
  assembly: string;
}

export interface Translations {
  appTitle: string;
  appSubtitle: string;
  standardBadge: string;
  tabs: {
    iso286: string;
    iso2768: string;
    gaugeBlocks: string;
    gdt3d: string;
    keysSplines: string;
    gears: string;
  };
  theme: {
    dark: string;
    light: string;
    guideBtn: string;
  };
  controls: {
    nominalDiameter: string;
    diameterRangeHint: string;
    diameterError: string;
    stepLabel: string;
    toleranceFactor: string;
    fitSystem: string;
    holeBasis: string;
    shaftBasis: string;
    customBasis: string;
    holeClass: string;
    shaftClass: string;
    letter: string;
    grade: string;
    units: string;
    preferredFits: string;
    fitWizardBtn: string;
    swapBasisHint: string;
  };
  fitTypes: Record<FitType, { label: string; short: string; desc: string }>;
  chart: {
    title: string;
    subtitle: string;
    zeroLine: string;
    holeZone: string;
    shaftZone: string;
    nominal: string;
    clearanceLabel: string;
    interferenceLabel: string;
    deltaRuleBadge: string;
    measuredHoleMarker: string;
    measuredShaftMarker: string;
    offScale: string;
  };
  results: {
    holeDetails: string;
    shaftDetails: string;
    fitAnalysis: string;
    upperDev: string;
    lowerDev: string;
    maxLimit: string;
    minLimit: string;
    toleranceWidth: string;
    meanSize: string;
    maxClearance: string;
    minClearance: string;
    maxInterference: string;
    minInterference: string;
    fitTolerance: string;
    cadCalloutsTitle: string;
    copy: string;
    copied: string;
    copyBoth: string;
    workshopNotesTitle: string;
    typicalApplications: string;
    assemblyMethod: string;
    assemblyBadges: Record<AssemblyTier, string>;
    shrinkFitAdvisory: string;
    manufacturingTitle: string;
    tightestGradeLabel: string;
    machiningProcesses: Record<MachiningTier, { range: string; process: string }>;
    precisionWarningBadge: string;
    standardNoteTitle: string;
    warnings: Record<string, string>;
  };
  workshopNotes: Record<WorkshopNoteKey, WorkshopNoteContent>;
  probability: {
    title: string;
    subtitle: string;
    badge6Sigma: string;
    clearanceProb: string;
    interferenceProb: string;
    meanClearance: string;
    combinedSigma: string;
    probableMaxClearance: string;
    probableMaxInterference: string;
    interferenceRegion: string;
    clearanceRegion: string;
    zeroBoundary: string;
    meanMarker: string;
    axisLabel: string;
    assumptionFootnote: string;
  };
  wizard: {
    title: string;
    subtitle: string;
    stepLabel: string;
    steps: [string, string, string];
    back: string;
    startOver: string;
    close: string;
    applyFit: string;
    step1Question: string;
    step1Hint: string;
    motionYesTitle: string;
    motionYesDesc: string;
    motionYesBadge: string;
    motionNoTitle: string;
    motionNoDesc: string;
    motionNoBadge: string;
    step2MotionQuestion: string;
    step2MotionHint: string;
    step2StationaryQuestion: string;
    step2StationaryHint: string;
    stationaryGroups: {
      frequent: { title: string; desc: string };
      occasional: { title: string; desc: string };
      permanent: { title: string; desc: string };
    };
    step3Title: string;
    step3Subtitle: string;
    whyItFits: string;
    examplesLabel: string;
    assemblyTipLabel: string;
    previewAtNominal: string;
    options: Record<
      string,
      {
        name: string;
        shortDesc: string;
        reason: string;
        examples: string;
        assemblyTip: string;
      }
    >;
  };
  checker: {
    title: string;
    subtitle: string;
    clear: string;
    holeInputLabel: string;
    shaftInputLabel: string;
    limitsLabel: string;
    passBadge: string;
    undersizeBadge: string;
    oversizeBadge: string;
    withinTolerance: string;
    overMaxLabel: string;
    underMinLabel: string;
    devFromNominal: string;
    actualFitTitle: string;
    actualClearance: string;
    actualInterference: string;
    actualZeroFit: string;
    enterPrompt: string;
  };
  iso2768: {
    title: string;
    subtitle: string;
    standardRef: string;
    categoryLinear: string;
    categoryChamfer: string;
    categoryAngular: string;
    dimensionInputLinear: string;
    dimensionInputChamfer: string;
    dimensionInputAngular: string;
    toleranceClass: string;
    classes: Record<Iso2768Class, { name: string; desc: string }>;
    permissibleDeviation: string;
    activeRange: string;
    notApplicable: string;
    outOfRange: string;
    minLimit: string;
    maxLimit: string;
    tableRangeHeader: string;
    tableAngularHeader: string;
    calloutExample: string;
    noteText: string;
  };
  gaugeBlocks: {
    title: string;
    subtitle: string;
    standardRef: string;
    targetDimension: string;
    precisionHint: string;
    setSelectorLabel: string;
    setM1Label: string;
    setM2Label: string;
    piecesUnit: string;
    toggleComposition: string;
    hideComposition: string;
    compositionRange: string;
    compositionStep: string;
    compositionQty: string;
    compositionTotal: string;
    quickFillFromFit: string;
    examplesLabel: string;
    blocksUsed: string;
    optimalBadge: string;
    highCountBadge: string;
    exactSumVerified: string;
    visualStackTitle: string;
    visualStackSubtitle: string;
    totalLength: string;
    traceTitle: string;
    colStep: string;
    colRemaining: string;
    colSelectedBlock: string;
    colNewRemainder: string;
    colSeries: string;
    seriesNames: Record<GaugeBlockSeriesKey, string>;
    errors: Record<GaugeBlockErrorCode, string>;
    switchSetSuggestion: string;
    metrologyTip: string;
  };
  gdt3d: {
    title: string;
    subtitle: string;
    standardRef: string;
    categoryForm: string;
    categoryProfile: string;
    categoryOrientation: string;
    categoryLocation: string;
    categoryRunout: string;
    noDatumBadge: string;
    datumActiveBadge: string;
    datumRequiredBadge: string;
    datumAxisRequiredBadge: string;
    datumRequiredGenericBadge: string;
    orientationDatumNote: string;
    locationDatumNote: string;
    runoutDatumNote: string;
    spinPlay: string;
    spinPause: string;
    dialHudTitle: string;
    dialInstantLabel: string;
    dialTirLabel: string;
    referenceLabel: string;
    refFree: string;
    refDatumA: string;
    datumExplanationFree: string;
    datumExplanationA: string;
    legendDatumA: string;
    fcfLabel: string;
    toleranceSlider: string;
    errorSlider: string;
    presetPass: string;
    presetLimit: string;
    presetFail: string;
    statusPass: string;
    statusFail: string;
    marginLabel: string;
    overLabel: string;
    autoRotate: string;
    resetView: string;
    dragHint: string;
    exaggerationNote: string;
    legendZone: string;
    legendPass: string;
    legendFail: string;
    ruleTitle: string;
    inspectionTitle: string;
    webglFallback: string;
    tolerances: Record<
      GdtFormType,
      {
        name: string;
        shortName: string;
        zoneSummary: string;
        ruleTemplate: string; // uses {t} placeholder
        inspectionTip: string;
      }
    >;
  };
  keysSplines: {
    title: string;
    subtitle: string;
    standardRef: string;
    subModeKey: string;
    subModeSpline: string;
    unitLabel: string;
    copyCallout: string;
    copied: string;
    preferredTag: string;
    key: {
      shaftDiameterLabel: string;
      shaftDiameterHint: string;
      shaftDiameterError: string;
      fitModeLabel: string;
      fitModes: Record<ParallelKeyFitMode, { label: string; short: string; desc: string }>;
      diameterStepLabel: string;
      crossSectionLabel: string;
      lengthRangeLabel: string;
      chamferLabel: string;
      filletLabel: string;
      keyHeightLabel: string;
      shaftKeyFitTitle: string;
      hubKeyFitTitle: string;
      keyWidthZone: string;
      shaftGrooveZone: string;
      hubGrooveZone: string;
      depthLimitsTitle: string;
      shaftDepthLabel: string;
      hubDepthLabel: string;
      drawingDimLabel: string;
      cadCalloutTitle: string;
      keyPartLabel: string;
      shaftPartLabel: string;
      hubPartLabel: string;
      svgTitle: string;
      svgSubtitle: string;
      svgShaftLabel: string;
      svgHubLabel: string;
      svgKeyLabel: string;
      svgActiveFitLegend: string;
      workshopTitle: string;
      workshopNotes: Record<ParallelKeyFitMode, { summary: string; tip: string }>;
      guideKeyNote: string;
    };
    spline: {
      seriesLabel: string;
      seriesNames: Record<SplineSeries, string>;
      sizeLabel: string;
      centeringLabel: string;
      centeringNames: Record<SplineCentering, { label: string; short: string }>;
      assemblyLabel: string;
      assemblyNames: Record<SplineAssemblyClass, string>;
      diameterFitOverride: string;
      widthFitOverride: string;
      geometrySummary: string;
      teethCount: string;
      minorDia: string;
      majorDia: string;
      toothWidth: string;
      rootRelief: string;
      chamferFillet: string;
      roleCentering: string;
      roleDriving: string;
      roleNonCentering: string;
      hubTolLabel: string;
      shaftTolLabel: string;
      freeReliefNote: string;
      cadDesignationTitle: string;
      assemblyCalloutLabel: string;
      hubCalloutLabel: string;
      shaftCalloutLabel: string;
      svgTitle: string;
      svgSubtitle: string;
      svgCenteringLegend: string;
      svgHubLabel: string;
      svgShaftLabel: string;
      workshopTitle: string;
      centeringNotes: Record<SplineCentering, { heading: string; whenToUse: string; heatTreatment: string }>;
    };
  };
  gears: {
    title: string;
    subtitle: string;
    standardRef: string;
    unitLabel: string;
    moduleLabel: string;
    teethLabel: string;
    pitchDiaLabel: string;
    overrideDiaLabel: string;
    faceWidthLabel: string;
    centerDistLabel: string;
    gradeModeLabel: string;
    uniformMode: string;
    mixedMode: string;
    uniformGradeLabel: string;
    kinematicGradeShort: string;
    smoothnessGradeShort: string;
    contactGradeShort: string;
    backlashClassLabel: string;
    backlashTolLabel: string;
    matchingDefault: string;
    gradeRuleHint: string;
    gradeRuleViolation: string;
    backlashUnsupportedWarn: string;
    cadCalloutTitle: string;
    compactCallout: string;
    fullCallout: string;
    copyCallout: string;
    copied: string;
    notSpecified: string;
    norm1Title: string;
    norm1Subtitle: string;
    norm2Title: string;
    norm2Subtitle: string;
    norm3Title: string;
    norm3Subtitle: string;
    norm4Title: string;
    norm4Subtitle: string;
    metrics: {
      fr: string;
      fp: string;
      fiSingleKin: string;
      fiDoubleKin: string;
      fvw: string;
      fc: string;
      fpt: string;
      fpb: string;
      ff: string;
      fiSingleSmooth: string;
      fiDoubleSmooth: string;
      fBeta: string;
      fx: string;
      fy: string;
      fpxn: string;
      fk: string;
      jnMin: string;
      fa: string;
      eHs: string;
      tH: string;
      eCs: string;
      tC: string;
      eWe: string;
      eWme: string;
      tWm: string;
      tW: string;
    };
    contactPatchTitle: string;
    contactPatchLength: string;
    contactPatchHeight: string;
    svgTitle: string;
    svgSubtitle: string;
    svgPitchCircle: string;
    svgBacklash: string;
    svgToothFlank: string;
    svgContactArea: string;
    backlashClassDesc: Record<GearBacklashClass, string>;
    applicationTitle: string;
    speedLimitLabel: string;
    roughnessLabel: string;
    efficiencyLabel: string;
    gradeBadgePrefix: string;
    processLabel: string;
    gradeApps: Record<GearAccuracyGrade, { title: string; applications: string; machining: string }>;
    inspectionTitle: string;
    spanCalcTitle: string;
    spanTeethLabel: string;
    spanNominalLabel: string;
    spanLimitsLabel: string;
    inspectionTips: string[];
  };
  footer: {
    reference: string;
    precisionNote: string;
  };
  guide: {
    title: string;
    subtitle: string;
    dontShowAgain: string;
    startUsingBtn: string;
    prevBtn: string;
    nextBtn: string;
    openTabBtn: string;
    closeAria: string;
    sectionTabs: [string, string, string, string, string, string, string];
    s1: {
      heading: string;
      intro: string;
      anatomyTitle: string;
      nominalTitle: string;
      nominalDesc: string;
      holeTitle: string;
      holeDesc: string;
      shaftTitle: string;
      shaftDesc: string;
      glossaryTitle: string;
      glossary: Array<{ code: string; title: string; desc: string }>;
    };
    s2: {
      heading: string;
      intro: string;
      cards: Array<{ key: 'wizard' | 'prob' | 'checker' | 'machining'; title: string; desc: string }>;
    };
    s3: {
      heading: string;
      intro: string;
      mostCommonTag: string;
      classes: Array<{ code: 'f' | 'm' | 'c' | 'v'; name: string; desc: string }>;
      tip: string;
    };
    s4: {
      heading: string;
      intro: string;
      m1Title: string;
      m1Desc: string;
      m2Title: string;
      m2Desc: string;
      quickFillTitle: string;
      quickFillDesc: string;
      metrologyTip: string;
    };
    s5: {
      heading: string;
      intro: string;
      groups: Array<{ name: string; symbols: string; datum: string; desc: string }>;
      controlsTitle: string;
      controlsList: string[];
      exaggerationNote: string;
    };
    s6: {
      heading: string;
      intro: string;
      keyTitle: string;
      keyDesc: string;
      splineTitle: string;
      splineDesc: string;
      centeringTip: string;
    };
    s7: {
      heading: string;
      intro: string;
      norms: Array<{ title: string; desc: string }>;
      ruleTip: string;
    };
  };
}

export const TRANSLATIONS: Record<Language, Translations> = {
  en: {
    appTitle: 'ISO 286 Tolerance & Fits Calculator',
    appSubtitle: 'Precision Limit & Fit Engineering Utility',
    standardBadge: 'ISO 286-1/286-2 · TCVN 2244-99',
    tabs: {
      iso286: 'ISO 286 Fits & Limits',
      iso2768: 'ISO 2768-1 General Tolerances',
      gaugeBlocks: 'Gauge Block Stack',
      gdt3d: 'GD&T 3D',
      keysSplines: 'Keys & Splines',
      gears: 'Gears',
    },
    theme: {
      dark: 'Dark',
      light: 'Light',
      guideBtn: 'Guide',
    },
    controls: {
      nominalDiameter: 'Nominal Size (D)',
      diameterRangeHint: 'Valid range: 1 – 3150 mm',
      diameterError: 'Enter a nominal size between 1 and 3150 mm.',
      stepLabel: 'ISO Step',
      toleranceFactor: 'Factor',
      fitSystem: 'Fit System',
      holeBasis: 'Hole Basis (H)',
      shaftBasis: 'Shaft Basis (h)',
      customBasis: 'Custom',
      holeClass: 'Hole Tolerance Zone',
      shaftClass: 'Shaft Tolerance Zone',
      letter: 'Class',
      grade: 'IT Grade',
      units: 'Display Unit',
      preferredFits: 'ISO Preferred Fits',
      fitWizardBtn: 'Fit Wizard',
      swapBasisHint: 'Switches basis class automatically',
    },
    fitTypes: {
      clearance: {
        label: 'Clearance Fit',
        short: 'CLEARANCE',
        desc: 'Hole is always larger than or equal to the shaft (Smin ≥ 0).',
      },
      transition: {
        label: 'Transition Fit',
        short: 'TRANSITION',
        desc: 'Depending on actual machined sizes, either clearance or interference may occur.',
      },
      interference: {
        label: 'Interference Fit',
        short: 'INTERFERENCE',
        desc: 'Shaft is always larger than or equal to the hole (Nmin ≥ 0).',
      },
    },
    chart: {
      title: 'Tolerance Zone Diagram',
      subtitle: 'Auto-scaled B-Rep limit zones relative to Zero Line (0)',
      zeroLine: 'ZERO LINE (0)',
      holeZone: 'HOLE',
      shaftZone: 'SHAFT',
      nominal: 'Nominal Ø',
      clearanceLabel: 'Clearance',
      interferenceLabel: 'Interference',
      deltaRuleBadge: 'Δ-Rule Applied',
      measuredHoleMarker: 'Dmeas',
      measuredShaftMarker: 'dmeas',
      offScale: 'Off-scale',
    },
    results: {
      holeDetails: 'Hole Limits',
      shaftDetails: 'Shaft Limits',
      fitAnalysis: 'Fit Analysis Summary',
      upperDev: 'Upper Dev.',
      lowerDev: 'Lower Dev.',
      maxLimit: 'Max Size',
      minLimit: 'Min Size',
      toleranceWidth: 'Tolerance',
      meanSize: 'Mean Size',
      maxClearance: 'Max Clearance (Smax)',
      minClearance: 'Min Clearance (Smin)',
      maxInterference: 'Max Interference (Nmax)',
      minInterference: 'Min Interference (Nmin)',
      fitTolerance: 'Fit Tolerance (Tf)',
      cadCalloutsTitle: 'CAD Drawing Callouts',
      copy: 'Copy',
      copied: 'Copied',
      copyBoth: 'Copy Fit Pair',
      workshopNotesTitle: 'Engineering & Workshop Notes',
      typicalApplications: 'Typical Applications',
      assemblyMethod: 'Assembly Method',
      assemblyBadges: {
        hand: 'Hand Assembly',
        mallet: 'Mallet / Puller',
        press: 'Hydraulic Press',
        shrink: 'Shrink Fit',
      },
      shrinkFitAdvisory:
        'Heavy interference (Nmax > 0.001·D): use thermal shrink fitting — heat the hole (hub) or cool the shaft (dry ice / liquid N₂) to prevent scoring and excessive press force.',
      manufacturingTitle: 'Manufacturing Capability & Feasibility',
      tightestGradeLabel: 'Tightest Grade',
      machiningProcesses: {
        ultra_precision: {
          range: 'IT1 – IT4',
          process: 'Ultra-precision lapping, jig grinding, or gauge-grade finishing',
        },
        grinding: {
          range: 'IT5 – IT6',
          process: 'Precision grinding, honing, or lapping',
        },
        fine_cnc: {
          range: 'IT7 – IT8',
          process: 'Fine turning, reaming, or CNC boring',
        },
        standard: {
          range: 'IT9 – IT11',
          process: 'Standard turning, milling, or drilling',
        },
        rough: {
          range: 'IT12+',
          process: 'Rough machining, casting, or standard 3D printing',
        },
      },
      precisionWarningBadge: 'Cannot be achieved with standard drilling or 3D printing',
      standardNoteTitle: 'Standard Coverage Note',
      warnings: {
        non_standard_grade_above_500:
          'ISO 286-1 formally tabulates IT6–IT18 for D > 500 mm; IT1–IT5 values above 500 mm are extrapolated.',
        j_non_standard_use_js:
          'ISO 286-1 recommends symmetric JS / js outside j5–j8 (shaft) or J6–J8 (hole) and for D > 500 mm.',
        deviation_extrapolated:
          'Outside tabulated ISO 286-1 diameter bounds for this letter; computed via ISO 286-1 Annex A formula.',
      },
    },
    workshopNotes: {
      loose_running: {
        title: 'Loose Running Fit',
        application:
          'Wide commercial tolerances or thermal expansion allowances: agricultural equipment, dusty linkages, and rough pivoted joints.',
        assembly: 'Free manual assembly with noticeable radial play; requires minimal lubrication control.',
      },
      free_running: {
        title: 'Free Running Fit',
        application:
          'Rotating shafts at high speed, heavy journal bearings, and assemblies with appreciable temperature changes.',
        assembly: 'Assembled freely by hand; accommodates hydrodynamic oil film.',
      },
      close_running: {
        title: 'Close Running Fit',
        application:
          'Precision running shafts on moderate loads/speeds, gearbox shafts in bronze bushings, and machine-tool slideways.',
        assembly: 'Easy hand assembly with reliable grease or oil lubrication clearance.',
      },
      sliding: {
        title: 'Sliding / Precision Location Fit',
        application:
          'Not intended for continuous high-speed rotation; ideal for sliding gears, clutch sleeves, precision guide pins, and valve spools.',
        assembly: 'Smooth hand assembly without perceptible play; lubricate before sliding.',
      },
      locational_clearance: {
        title: 'Locational Clearance Fit',
        application:
          'Stationary parts requiring accurate concentricity and frequent disassembly: dowel hubs, fixture rings, and interchangeable tool holders.',
        assembly: 'Snug hand assembly; zero minimum clearance allows precise coaxial alignment.',
      },
      locational_transition_loose: {
        title: 'Locational Transition Fit (Light)',
        application:
          'Accurate concentric location where slight clearance or light interference is acceptable: bearing inner rings, gears, and couplings with keys.',
        assembly: 'Assembled by hand pressure or light rubber/brass mallet taps; transmit torque via key or spline.',
      },
      locational_transition_tight: {
        title: 'Locational Transition Fit (Tight)',
        application:
          'Higher concentricity under vibration or reversing loads: heavy gears, pulleys, and precision rolling-element bearing housings.',
        assembly: 'Requires light arbor press or controlled mallet assembly; semi-permanent without thermal shrink.',
      },
      locational_interference: {
        title: 'Locational / Light Press Interference Fit',
        application:
          'Parts requiring rigidity and precise alignment without heavy bore stress: bushings in steel housings, bearing sleeves, and timing hubs.',
        assembly: 'Hydraulic or arbor press required; lubricate mating lead-in chamfers (15°–30°) to prevent galling.',
      },
      medium_drive: {
        title: 'Medium Drive Fit',
        application:
          'Permanent steel-on-steel assemblies transmitting moderate torque without keys, or thin-walled cast-iron shrink fits.',
        assembly: 'Arbor/hydraulic press or moderate thermal assembly (heating hub / cooling shaft).',
      },
      force_fit: {
        title: 'Heavy Force / Shrink Fit',
        application:
          'High-torque permanent joints in heavy steel components (crankshaft webs, railway wheelsets, heavy coupling hubs). Verify hoop stress!',
        assembly: 'Thermal shrink fit (induction heater + cryogenic shaft chill) or high-tonnage hydraulic press.',
      },
      generic_clearance: {
        title: 'General Clearance Fit',
        application:
          'Provides guaranteed positive clearance between mating surfaces for relative motion, alignment, or easy serviceability.',
        assembly: 'Manual assembly; verify oil-film or guiding clearance against operating temperature.',
      },
      generic_transition: {
        title: 'General Transition Fit',
        application:
          'Balances accurate coaxial locating with moderate disassembly effort; actual fit spans light clearance to light interference.',
        assembly: 'Hand press, rubber mallet, or light arbor press depending on measured part sizes.',
      },
      generic_interference: {
        title: 'General Interference Fit',
        application:
          'Provides permanent radial clamping force between shaft and hub for concentricity and torque transmission.',
        assembly: 'Hydraulic press or thermal shrink-fit; check hub wall thickness and yield safety factor.',
      },
    },
    probability: {
      title: 'Transition Fit Probability Analysis',
      subtitle: 'Statistical clearance vs. interference distribution across batch assemblies',
      badge6Sigma: '6σ Normal Model',
      clearanceProb: 'Clearance Probability (Ps)',
      interferenceProb: 'Interference Probability (Pn)',
      meanClearance: 'Mean Clearance (Sm)',
      combinedSigma: 'Std. Deviation (σs)',
      probableMaxClearance: 'Probable Max Clearance (Smax,p)',
      probableMaxInterference: 'Probable Max Interference (Nmax,p)',
      interferenceRegion: 'INTERFERENCE (S < 0)',
      clearanceRegion: 'CLEARANCE (S > 0)',
      zeroBoundary: '0 (Boundary)',
      meanMarker: 'Sm',
      axisLabel: 'Clearance S',
      assumptionFootnote:
        'Assumes 6σ normal distribution centered in tolerance zones (σD = TD/6, σd = Td/6, probable limits at ±3σs covering 99.73%).',
    },
    wizard: {
      title: 'Fit Selection Wizard',
      subtitle: 'Answer 2 quick questions to pick the right ISO 286 fit for your assembly',
      stepLabel: 'Step',
      steps: ['Relative Motion', 'Fit Requirement', 'Recommendation'],
      back: 'Back',
      startOver: 'Start Over',
      close: 'Close',
      applyFit: 'Apply Fit',
      step1Question: 'Does the shaft need to rotate or slide freely inside the hole?',
      step1Hint: 'Choose whether parts move continuously during operation or stay fixed together.',
      motionYesTitle: 'Yes — Continuous rotation or sliding',
      motionYesDesc: 'Bearings, rotating shafts, sliding gears, guide bushings, and pistons that need guaranteed running clearance.',
      motionYesBadge: 'Clearance Fits',
      motionNoTitle: 'No — Stationary / fixed assembly',
      motionNoDesc: 'Hubs, gears, bearing rings, locating pins, or press-fitted sleeves that do not rotate relative to each other.',
      motionNoBadge: 'Location / Transition / Press',
      step2MotionQuestion: 'How much running clearance and precision do you need?',
      step2MotionHint: 'Tighter clearances improve guidance accuracy but require finer machining and lubrication.',
      step2StationaryQuestion: 'How often will this assembly be taken apart, and how much load does it carry?',
      step2StationaryHint: 'Select the assembly frequency and preferred fit tightness.',
      stationaryGroups: {
        frequent: {
          title: 'Frequent hand assembly / disassembly (Locational)',
          desc: 'Easy to assemble by hand while keeping parts accurately centered.',
        },
        occasional: {
          title: 'Occasional disassembly with mallet or puller (Accurate alignment)',
          desc: 'Ideal for gears, pulleys, couplings, and rolling-element bearings.',
        },
        permanent: {
          title: 'Permanent assembly / heavy torque transmission',
          desc: 'Press or thermal shrink fit capable of carrying load without keys.',
        },
      },
      step3Title: 'Recommended ISO 286 Fit',
      step3Subtitle: 'Review the plain-language rationale and live limits for your current nominal diameter.',
      whyItFits: 'Why this fit matches your use case',
      examplesLabel: 'Typical Applications',
      assemblyTipLabel: 'Workshop & Assembly Tip',
      previewAtNominal: 'Live preview at current nominal size',
      options: {
        'H11/c11': {
          name: 'Loose Running Fit',
          shortDesc: 'Generous play for rough environments, dirt, corrosion, or big temperature swings.',
          reason:
            'Provides large positive clearance so parts still move freely even with coarse machining, thermal expansion, or dust contamination.',
          examples: 'Agricultural machinery pivots, rough linkages, brake levers, and corroded outdoor shafts.',
          assemblyTip: 'Assembles effortlessly by hand; economical to manufacture on standard lathes/drills.',
        },
        'H9/d9': {
          name: 'Free Running Fit',
          shortDesc: 'Reliable clearance for high-speed rotation, heavy journal bearings, and warm-running shafts.',
          reason:
            'Guarantees enough radial clearance for a full hydrodynamic oil film and thermal growth without binding.',
          examples: 'High-speed rotating shafts, heavy plain journal bearings, electric motor sleeves, and pump shafts.',
          assemblyTip: 'Free hand assembly; ensure steady oil or grease lubrication flow.',
        },
        'H8/f7': {
          name: 'Close Running Fit',
          shortDesc: 'Smooth, accurate running motion at moderate speeds and loads.',
          reason:
            'Balances accurate radial guidance with consistent clearance for grease or oil lubrication under normal operating temperatures.',
          examples: 'Gearbox shafts in bronze bushings, machine-tool leadscrews, precision spindles, and rotary actuators.',
          assemblyTip: 'Easy hand assembly; reamed or bored hole paired with turned/ground shaft.',
        },
        'H7/g6': {
          name: 'Precision Sliding Fit',
          shortDesc: 'Very tight clearance for precision guiding with almost zero perceptible play.',
          reason:
            'Keeps minimum clearance tiny so parts slide and turn smoothly without wobble, while still guaranteeing they never jam.',
          examples: 'Sliding gearbox gears, clutch sleeves, precision dowel guide pins, hydraulic valve spools, and jigs.',
          assemblyTip: 'Smooth hand assembly with light oil film; avoid continuous high-speed rotation.',
        },
        'H7/h6': {
          name: 'Locational Clearance Fit',
          shortDesc: 'Snug hand fit with zero minimum clearance for frequent tool-free disassembly.',
          reason:
            'Guarantees parts will never interfere (Smin = 0) while holding tight concentricity for parts removed and reinstalled often.',
          examples: 'Interchangeable fixture rings, tool holders, quick-change collars, and precision stationary locating spigots.',
          assemblyTip: 'Snug hand assembly without hammers; clean burrs carefully so parts seat smoothly.',
        },
        'H7/js6': {
          name: 'Symmetric Light Location Fit',
          shortDesc: 'Centered tolerance zone for ultra-snug locating with minimal hand or light-tap effort.',
          reason:
            'The shaft tolerance is split symmetrically around zero, delivering tighter average concentricity than H7/h6 while staying easy to service.',
          examples: 'Precision coupling halves, alignment flanges, light-load bearing housings, and optical/instrument mounts.',
          assemblyTip: 'Assemble by firm hand pressure or gentle palm/rubber-mallet tap.',
        },
        'H7/k6': {
          name: 'Light Transition Fit',
          shortDesc: 'Accurate concentric alignment for keyed gears, couplings, and bearing inner rings.',
          reason:
            'Eliminates unwanted radial play under load while keeping interference mild enough for servicing with a standard puller.',
          examples: 'Rolling-element bearing inner rings, keyed gears, timing pulleys, and flywheel hubs.',
          assemblyTip: 'Assemble with a rubber/brass mallet or light arbor press; use a key or spline to transmit torque.',
        },
        'H7/m6': {
          name: 'Tight Transition Fit',
          shortDesc: 'Higher interference probability for vibration, shock, or reversing radial loads.',
          reason:
            'Shifts the shaft zone deeper into interference for rock-solid concentricity while still allowing occasional maintenance disassembly.',
          examples: 'Heavy-duty gears, high-speed pulleys, precision bearing seats under heavy radial load, and camshaft sprockets.',
          assemblyTip: 'Use an arbor press or controlled mallet taps with light assembly oil; disassemble with a puller.',
        },
        'H7/p6': {
          name: 'Light Press Interference Fit',
          shortDesc: 'Guaranteed interference for rigid, permanent assemblies without heavy bore stress.',
          reason:
            'Ensures positive clamping interference across every part in the batch, preventing fretting or micro-slip in steel and cast-iron housings.',
          examples: 'Bronze bushings pressed into steel housings, hardened dowel sleeves, gear rims, and motor shaft hubs.',
          assemblyTip: 'Press-fit with an arbor or hydraulic press; add a 15°–30° lead-in chamfer and apply anti-seize/oil.',
        },
        'H7/s6': {
          name: 'Medium Drive / Shrink Fit',
          shortDesc: 'High clamping force for permanent heavy-torque assemblies without keys.',
          reason:
            'Generates strong radial contact pressure capable of transmitting substantial torque directly through friction in steel components.',
          examples: 'Permanent steel couplings, heavy gear hubs, crankshaft pins, and high-torque rotor hubs.',
          assemblyTip: 'Use thermal shrink assembly (heat hub / chill shaft) or hydraulic press; verify hub hoop stress against yield strength.',
        },
      },
    },
    checker: {
      title: 'Measured Part Go / No-Go Checker',
      subtitle: 'Enter actual micrometer/CMM readings (mm) to verify against ISO limits',
      clear: 'Clear',
      holeInputLabel: 'Measured Hole (Dmeas)',
      shaftInputLabel: 'Measured Shaft (dmeas)',
      limitsLabel: 'Limits',
      passBadge: 'PASS',
      undersizeBadge: 'UNDERSIZE',
      oversizeBadge: 'OVERSIZE',
      withinTolerance: 'Margin to nearest limit',
      overMaxLabel: 'over',
      underMinLabel: 'below',
      devFromNominal: 'Dev',
      actualFitTitle: 'Actual Assembled Fit (Sactual = Dmeas − dmeas)',
      actualClearance: 'Actual Clearance',
      actualInterference: 'Actual Interference',
      actualZeroFit: 'Exact Zero Fit',
      enterPrompt: 'Enter measured Hole and/or Shaft diameters to plot live Go/No-Go markers on the diagram.',
    },
    iso2768: {
      title: 'ISO 2768-1 General Tolerances',
      subtitle: 'Permissible deviations for untoleranced linear, chamfer/radius, and angular dimensions',
      standardRef: 'ISO 2768-1:1989 · TCVN 2263-1:2007',
      categoryLinear: 'Linear Dimensions',
      categoryChamfer: 'External Radii & Chamfers',
      categoryAngular: 'Angular Dimensions',
      dimensionInputLinear: 'Nominal Linear Dimension (mm)',
      dimensionInputChamfer: 'Radius / Chamfer Height (mm)',
      dimensionInputAngular: 'Length of Shorter Side (mm)',
      toleranceClass: 'General Tolerance Class',
      classes: {
        f: { name: 'f — Fine', desc: 'Precision CNC machining & instrument parts' },
        m: { name: 'm — Medium', desc: 'Standard workshop machining (most common)' },
        c: { name: 'c — Coarse', desc: 'Sheet metal, weldments & rough machining' },
        v: { name: 'v — Very Coarse', desc: 'Castings, forgings & heavy structural work' },
      },
      permissibleDeviation: 'Permissible Deviation',
      activeRange: 'Nominal Step',
      notApplicable: 'Not standardized (specify explicit tolerance)',
      outOfRange: 'Outside ISO 2768-1 range',
      minLimit: 'Min Limit',
      maxLimit: 'Max Limit',
      tableRangeHeader: 'Nominal Dimension Range',
      tableAngularHeader: 'Shorter Side Length Range',
      calloutExample: 'Title Block Callout',
      noteText:
        'For nominal sizes below 0.5 mm (linear/chamfer), ISO 2768-1 requires tolerances to be indicated directly adjacent to the dimension on the drawing.',
    },
    gaugeBlocks: {
      title: 'Metric Gauge Block Stack Calculator',
      subtitle: 'Minimum-block right-to-left wringing selection for 88-piece metric sets (M88/1 & M88/2)',
      standardRef: 'ISO 3650 · 88-Piece Metric Sets',
      targetDimension: 'Target Dimension (mm)',
      precisionHint: 'Step 0.0005 mm (up to 4 decimals)',
      setSelectorLabel: 'Gauge Block Set',
      setM1Label: 'Set M88/1',
      setM2Label: 'Set M88/2',
      piecesUnit: 'pcs',
      toggleComposition: 'View 88-pc Set Composition',
      hideComposition: 'Hide Set Composition',
      compositionRange: 'Nominal Range',
      compositionStep: 'Step',
      compositionQty: 'Qty',
      compositionTotal: 'Total Unique Blocks',
      quickFillFromFit: 'Quick-Fill from Active Fit',
      examplesLabel: 'Examples',
      blocksUsed: 'Blocks Used',
      optimalBadge: 'Optimal (≤ 5 blocks)',
      highCountBadge: '> 5 blocks (higher wring uncertainty)',
      exactSumVerified: 'Exact Sum Verified',
      visualStackTitle: 'Visual Wrung Block Stack',
      visualStackSubtitle: 'Proportional steel gauge blocks wrung face-to-face (each block used at most once)',
      totalLength: 'Total',
      traceTitle: 'Step-by-Step Subtraction Trace (Right-to-Left Method)',
      colStep: '#',
      colRemaining: 'Remaining (mm)',
      colSelectedBlock: 'Selected Block (−)',
      colNewRemainder: 'New Remainder',
      colSeries: 'Series',
      seriesNames: {
        half_micron: '0.0005 mm Base',
        thousandth: '0.001 mm Series',
        hundredth: '0.01 mm Series',
        half_mm: '0.5 mm Series',
        tens_mm: '10 mm Series',
      },
      errors: {
        invalid_number: 'Enter a valid numeric target dimension in mm.',
        non_positive: 'Target dimension must be greater than 0 mm.',
        invalid_precision:
          'Dimension must be an exact multiple of 0.0005 mm (finest increment available in 88-piece sets).',
        exceeds_max:
          'Target dimension exceeds the maximum stackable length of this 88-piece gauge block set.',
        too_small_for_set:
          'Cannot form this exact small dimension with the selected set without repeating blocks (check the minimum 1.00x / 2.00x base blocks required for fine decimals).',
      },
      switchSetSuggestion: 'Switch to',
      metrologyTip:
        'Metrology best practice: use 5 or fewer wrung blocks whenever possible to minimize cumulative wringing film error and thermal drift.',
    },
    gdt3d: {
      title: 'Interactive 3D GD&T Visualizer',
      subtitle: 'Complete 14-Symbol Suite (Form, Profile, Orientation, Location & Runout) — orbit, zoom, and inspect real-time tolerance zones',
      standardRef: 'ISO 1101 · ASME Y14.5',
      categoryForm: 'Form',
      categoryProfile: 'Profile',
      categoryOrientation: 'Orientation',
      categoryLocation: 'Location',
      categoryRunout: 'Runout',
      noDatumBadge: 'No Datum Required',
      datumActiveBadge: 'Datum A Active',
      datumRequiredBadge: 'Datum A Required',
      datumAxisRequiredBadge: 'Datum Axis A Required',
      datumRequiredGenericBadge: 'Datum Required',
      orientationDatumNote:
        'Orientation tolerances always require a datum reference: the cyan tolerance zone is strictly locked in angle to Datum A (gold base plane), while floating in height/distance.',
      locationDatumNote:
        'Location tolerances lock both position and orientation of the cyan tolerance zone strictly to the highlighted gold Datum Reference Frame (A / B / C).',
      runoutDatumNote:
        'Runout tolerances are dynamic 360° inspection controls around Datum Axis A (gold bearing journal): watch the dial indicator ride the spinning shaft to measure Full Indicator Movement (FIM / TIR).',
      spinPlay: 'Play 360°',
      spinPause: 'Pause 360°',
      dialHudTitle: 'Dial Indicator (FIM / TIR)',
      dialInstantLabel: 'Live Probe',
      dialTirLabel: 'TIR',
      referenceLabel: 'Datum Reference',
      refFree: 'Free (Form Only)',
      refDatumA: 'Datum A (Fixed to Base)',
      datumExplanationFree:
        'Without a datum, the cyan tolerance zone floats freely to control only the shape (form) of the contour.',
      datumExplanationA:
        'Adding Datum A locks the tolerance zone’s height and orientation relative to the highlighted gold base plane.',
      legendDatumA: 'Datum Reference',
      fcfLabel: 'Feature Control Frame',
      toleranceSlider: 'Tolerance Zone (t)',
      errorSlider: 'Actual Surface Error (e)',
      presetPass: 'PASS',
      presetLimit: 'At Limit',
      presetFail: 'FAIL',
      statusPass: 'PASS',
      statusFail: 'FAIL',
      marginLabel: 'Margin',
      overLabel: 'over t',
      autoRotate: 'Auto-Rotate',
      resetView: 'Reset View',
      dragHint: 'Drag to orbit · Scroll/pinch to zoom',
      exaggerationNote: 'Exaggerated 3D scale for visual clarity',
      legendZone: 'Tolerance Zone (t)',
      legendPass: 'Compliant Surface',
      legendFail: 'Out of Tolerance (|δ| > t/2)',
      ruleTitle: 'Engineering Rule',
      inspectionTitle: 'Workshop Inspection Tip',
      webglFallback: 'WebGL is unavailable in this browser context. Please enable hardware acceleration to view the interactive 3D GD&T scene.',
      tolerances: {
        flatness: {
          name: 'Flatness',
          shortName: 'Flatness',
          zoneSummary: 'Two parallel planes separated by t',
          ruleTemplate:
            'All points on the referenced top surface must lie between two parallel planes separated by {t} mm, regardless of orientation.',
          inspectionTip:
            'Level the workpiece on a granite surface plate using three adjustable jacks and sweep a dial test indicator across the entire surface (or scan via CMM / optical flat).',
        },
        straightness: {
          name: 'Straightness (Surface Line)',
          shortName: 'Straightness',
          zoneSummary: 'Two parallel lines of width t along the axial element',
          ruleTemplate:
            'Every longitudinal line element on the cylindrical surface must lie between two parallel straight lines separated by {t} mm.',
          inspectionTip:
            'Support the shaft on V-blocks on a granite plate and traverse a dial indicator along the top generator, or verify with a precision knife-edge straightedge and feeler gauges.',
        },
        circularity: {
          name: 'Circularity (Roundness)',
          shortName: 'Circularity',
          zoneSummary: 'Two concentric circles radially separated by t',
          ruleTemplate:
            'Every circular cross-section perpendicular to the axis must lie between two concentric circles separated radially by {t} mm.',
          inspectionTip:
            'Use a precision rotary roundness tester (Talyrond) or CMM. Note: a standard 2-point micrometer cannot detect constant-diameter 3-lobed errors — use a 60° V-block + dial indicator instead.',
        },
        cylindricity: {
          name: 'Cylindricity',
          shortName: 'Cylindricity',
          zoneSummary: 'Two coaxial cylinders radially separated by t',
          ruleTemplate:
            'The entire cylindrical outer surface must simultaneously lie between two coaxial cylinders separated radially by {t} mm (controls roundness, straightness, and taper together).',
          inspectionTip:
            'Inspect on a spindle roundness/cylindricity machine or CMM by taking multiple circular traces along the full axial length of the shaft without re-clamping.',
        },
        profileLine: {
          name: 'Profile of a Line',
          shortName: 'Profile of a Line',
          zoneSummary: 'Two parallel offset curves (±t/2) along a 2D cross-section',
          ruleTemplate:
            'Every 2D cross-sectional line element along the curved contour must lie between two parallel curves offset ±{halfT} mm (total width {t} mm) from the true theoretical profile.',
          inspectionTip:
            'Measure using an optical comparator (profile projector), contour tracing stylus, or CMM 2D section scan aligned to the theoretical CAD curve (and Datum A when specified).',
        },
        profileSurface: {
          name: 'Profile of a Surface',
          shortName: 'Profile of a Surface',
          zoneSummary: 'Two parallel 3D offset shells (±t/2) wrapping the entire contour',
          ruleTemplate:
            'Every point across the entire 3D sculpted surface must simultaneously lie between two parallel offset boundary shells separated by {t} mm (±{halfT} mm) around the true CAD surface.',
          inspectionTip:
            'Inspect with a Coordinate Measuring Machine (CMM) or structured-light 3D optical scanner by comparing the full point cloud against the nominal CAD model (locked to Datum A when referenced).',
        },
        parallelism: {
          name: 'Parallelism',
          shortName: 'Parallelism',
          zoneSummary: 'Two parallel planes separated by t, locked at 0° to Datum A',
          ruleTemplate:
            'All points on the top surface must lie between two parallel planes separated by {t} mm that are strictly parallel (0°) to Datum plane A.',
          inspectionTip:
            'Rest Datum A flat on a calibrated granite surface plate and sweep a dial test indicator on a height stand across the entire top surface — total indicator reading (TIR) must not exceed t.',
        },
        perpendicularity: {
          name: 'Perpendicularity',
          shortName: 'Perpendicularity',
          zoneSummary: 'Two vertical parallel planes separated by t, locked at 90° to Datum A',
          ruleTemplate:
            'All points on the vertical wall must lie between two parallel planes separated by {t} mm that are strictly perpendicular (90°) to Datum plane A.',
          inspectionTip:
            'Place Datum A firmly on a granite surface plate and traverse a dial indicator vertically along the wall against a precision master granite/cylinder square (or probe on a CMM).',
        },
        angularity: {
          name: 'Angularity (Basic 45°)',
          shortName: 'Angularity',
          zoneSummary: 'Two parallel planes separated by t, locked at basic 45° to Datum A',
          ruleTemplate:
            'All points on the inclined face must lie between two parallel planes separated by {t} mm oriented at the exact basic angle of 45° relative to Datum plane A.',
          inspectionTip:
            'Set up a precision sine bar with gauge blocks (from the Gauge Block Stack tab!) to tilt Datum A by exactly 45° so the angled face lies horizontal, then sweep a dial test indicator across it.',
        },
        position: {
          name: 'Position (True Position)',
          shortName: 'Position',
          zoneSummary: 'Cylindrical zone Øt centered on True Position [X, Y], perpendicular to A',
          ruleTemplate:
            'The actual axis of the hole/pin must lie completely within a cylindrical tolerance zone of diameter ∅{t} mm centered at the basic True Position [X, Y] referenced to Datums A, B, and C (diametral error = 2 × radial offset).',
          inspectionTip:
            'Inspect on a CMM using Datum Reference Frame A|B|C to compute 2√(ΔX² + ΔY²), or verify rapidly on the shop floor using a hardened functional Go-gauge (receiving fixture).',
        },
        concentricity: {
          name: 'Concentricity (Coaxiality)',
          shortName: 'Concentricity',
          zoneSummary: 'Cylindrical zone Øt strictly coaxial with Datum Axis A',
          ruleTemplate:
            'All derived median points of the stepped journal must lie within a cylindrical tolerance zone of diameter ∅{t} mm strictly coaxial with Datum Axis A.',
          inspectionTip:
            'Measure on a CMM by probing diametrically opposing surface pairs to construct derived median points (or check via precision V-block + opposing dial indicators). Note: ASME Y14.5-2018 recommends Position or Runout for most rotating shafts.',
        },
        symmetry: {
          name: 'Symmetry',
          shortName: 'Symmetry',
          zoneSummary: 'Two parallel planes separated by t (±t/2), centered on Datum Plane A',
          ruleTemplate:
            'All derived median points of the central slot must lie between two parallel planes separated by {t} mm (±{halfT} mm), strictly centered on Datum Center Plane A.',
          inspectionTip:
            'Inspect on a CMM by probing opposing slot walls against the outer Datum A center plane, or flip the block on a granite surface plate with a height gauge & dial test indicator to measure center-plane offset.',
        },
        circularRunout: {
          name: 'Circular Runout',
          shortName: 'Circular Runout',
          zoneSummary: 'Two concentric circles radially separated by t, centered on Datum Axis A',
          ruleTemplate:
            'At any single circular cross-section, the full indicator movement (FIM / TIR) during one complete 360° rotation about Datum Axis A must not exceed {t} mm (controls circularity + coaxiality together).',
          inspectionTip:
            'Mount Datum Axis A on precision V-blocks or between centers, touch a stationary dial indicator to the measured cross-section, rotate the shaft 360°, and verify TIR ≤ t.',
        },
        totalRunout: {
          name: 'Total Runout',
          shortName: 'Total Runout',
          zoneSummary: 'Two coaxial cylinders radially separated by t, coaxial with Datum Axis A',
          ruleTemplate:
            'Across the entire cylindrical surface simultaneously, the full indicator movement (FIM / TIR) as the shaft rotates 360° and the probe traverses end-to-end must not exceed {t} mm (controls cylindricity + coaxiality + taper).',
          inspectionTip:
            'Mount Datum Axis A in precision centers or a rotary spindle, rotate the part 360° continuously while traversing the dial indicator along the entire axial length, and verify cumulative TIR ≤ t.',
        },
      },
    },
    keysSplines: {
      title: 'Parallel Keys & Straight-Sided Splines',
      subtitle: 'Standard dimensions, ISO tolerance zones, µm fit limits & CAD designations (TCVN 4216 / TCVN 2324-78)',
      standardRef: 'TCVN 4216–4218 · TCVN 2324-78 · GOST 1139',
      subModeKey: 'Parallel Key (Then bằng)',
      subModeSpline: 'Straight-Sided Spline (Then hoa)',
      unitLabel: 'Units',
      copyCallout: 'Copy Callout',
      copied: 'Copied',
      preferredTag: 'Preferred',
      key: {
        shaftDiameterLabel: 'Shaft Diameter d (mm)',
        shaftDiameterHint: '6 – 500 mm',
        shaftDiameterError: 'Enter a shaft diameter between 6 and 500 mm (Table 4.1).',
        fitModeLabel: 'Key Fit Class (Table 4.4)',
        fitModes: {
          free: {
            label: 'Free Sliding',
            short: 'H9 / D10',
            desc: 'Axially sliding hub (e.g. gearbox sliding gears). Shaft H9/h9, Hub D10/h9.',
          },
          normal: {
            label: 'Normal Fit',
            short: 'N9 / JS9',
            desc: 'Standard general-purpose batch production. Shaft N9/h9, Hub JS9/h9.',
          },
          tight: {
            label: 'Tight Fit',
            short: 'P9 / P9',
            desc: 'Heavy shock/reversing loads & single-piece assembly. Shaft P9/h9, Hub P9/h9.',
          },
        },
        diameterStepLabel: 'Shaft Range',
        crossSectionLabel: 'Key Section b × h',
        lengthRangeLabel: 'Std Length l',
        chamferLabel: 'Key Chamfer s×45°',
        filletLabel: 'Groove Fillet r',
        keyHeightLabel: 'Key Height h Tol.',
        shaftKeyFitTitle: 'Shaft Keyway – Key Fit (b)',
        hubKeyFitTitle: 'Hub Keyway – Key Fit (b)',
        keyWidthZone: 'Key (b)',
        shaftGrooveZone: 'Shaft Keyway',
        hubGrooveZone: 'Hub Keyway',
        depthLimitsTitle: 'Keyway Depth Limits (Table 4.5)',
        shaftDepthLabel: 'Shaft Depth t₁',
        hubDepthLabel: 'Hub Depth t₂',
        drawingDimLabel: 'Drawing Dim.',
        cadCalloutTitle: 'CAD Drawing Callouts',
        keyPartLabel: 'Parallel Key',
        shaftPartLabel: 'Shaft Keyway',
        hubPartLabel: 'Hub Keyway',
        svgTitle: 'Parallel Key Cross-Section',
        svgSubtitle: 'Shaft–Key–Hub geometry highlighting active width b mating flanks',
        svgShaftLabel: 'Shaft (d)',
        svgHubLabel: 'Hub',
        svgKeyLabel: 'Key (b × h)',
        svgActiveFitLegend: 'Active Width b Fit Flanks',
        workshopTitle: 'Engineering & Workshop Notes',
        workshopNotes: {
          free: {
            summary: 'Use Free Fit (Shaft H9/h9, Hub D10/h9) when the hub slides axially along the shaft or for very long keys where alignment errors must be absorbed.',
            tip: 'Ensure smooth keyway flank finish (Ra ≤ 2.5 µm) and generous chamfering on key ends to prevent galling during axial sliding.',
          },
          normal: {
            summary: 'Normal Fit (Shaft N9/h9, Hub JS9/h9) is the default choice in serial/mass production for pulleys, gears, and couplings under steady torque.',
            tip: 'The key seats snugly in the shaft groove (N9/h9 transition) while allowing clean assembly/disassembly of the hub (JS9/h9) without damaging the shaft.',
          },
          tight: {
            summary: 'Tight Fit (Shaft P9/h9, Hub P9/h9) prevents key hammering and fretting under heavy shock loads, frequent reversals, or single-piece heavy machinery.',
            tip: 'Requires light press or brass-drift driving during assembly. Verify slot symmetry carefully because tight interference magnifies misalignment.',
          },
        },
        guideKeyNote: 'Note (Guide Keys): For fixed guide keys with sliding hubs, the textbook also recommends Shaft N9/h9 paired with Hub D10/h9.',
      },
      spline: {
        seriesLabel: 'Spline Series (Table 4.6)',
        seriesNames: {
          light: 'Light Series (Loạt nhẹ)',
          medium: 'Medium Series (Loạt trung bình)',
          heavy: 'Heavy Series (Loạt nặng)',
        },
        sizeLabel: 'Standard Size (z × d × D)',
        centeringLabel: 'Centering Method (Fig. 4-5)',
        centeringNames: {
          D: { label: 'Outer Dia. D', short: 'Center on D' },
          d: { label: 'Inner Dia. d', short: 'Center on d' },
          b: { label: 'Tooth Flank b', short: 'Center on b' },
        },
        assemblyLabel: 'Assembly Fit Class',
        assemblyNames: {
          sliding: 'Sliding (Di động)',
          fixed: 'Fixed / Transition (Cố định)',
        },
        diameterFitOverride: 'Centering Diameter Fit (Tables 4.9 / 4.11)',
        widthFitOverride: 'Tooth Width b Fit (Tables 4.10 / 4.12 / 4.13)',
        geometrySummary: 'Nominal Geometry (Table 4.6)',
        teethCount: 'Teeth z',
        minorDia: 'Minor d',
        majorDia: 'Major D',
        toothWidth: 'Width b',
        rootRelief: 'Min Root d₁',
        chamferFillet: 'Chamfer f / Fillet r',
        roleCentering: 'Centering Element',
        roleDriving: 'Torque Flank Fit',
        roleNonCentering: 'Non-Centering (Table 4.14)',
        hubTolLabel: 'Hub (Internal)',
        shaftTolLabel: 'Shaft (External)',
        freeReliefNote: 'Free relief: shaft root ≥ d₁',
        cadDesignationTitle: 'TCVN 2324-78 CAD Drawing Designation',
        assemblyCalloutLabel: 'Assembly Callout',
        hubCalloutLabel: 'Hub Detail',
        shaftCalloutLabel: 'Shaft Detail',
        svgTitle: 'Straight-Sided Spline Cross-Section',
        svgSubtitle: 'Exact z-tooth procedural cross-section highlighting active centering surfaces',
        svgCenteringLegend: 'Active Centering Surfaces',
        svgHubLabel: 'Hub',
        svgShaftLabel: 'Shaft',
        workshopTitle: 'Centering & Heat-Treatment Notes',
        centeringNotes: {
          D: {
            heading: 'Centering on Outer Diameter D (Most Economical High-Precision Choice)',
            whenToUse: 'Use when high concentricity is required and the hub is NOT through-hardened (hardness ≤ 35 HRC) so the hub bore can be finished cleanly by broaching and the shaft OD by cylindrical grinding.',
            heatTreatment: 'Heat-treatment limit: Hardening the hub after broaching distorts D, and internal grinding of stepped spline major diameter D is impractical.',
          },
          d: {
            heading: 'Centering on Inner Diameter d (Best for Hardened High-Precision Hubs)',
            whenToUse: 'Use when BOTH high concentricity and high surface hardness (> 40–50 HRC, e.g. hardened gearbox sliding gears) are required.',
            heatTreatment: 'Heat-treatment advantage: After carburizing/quenching, the hub bore d can be finish-ground on a standard internal cylindrical grinder, and the shaft root d on a profiled spline grinder (higher cost, highest accuracy).',
          },
          b: {
            heading: 'Centering on Tooth Flanks b (Torque Sharing & Reversing Loads)',
            whenToUse: 'Simplest to machine with lower concentricity precision; used when high torque distribution across all teeth or frequent load reversal is prioritized over tight radial runout.',
            heatTreatment: 'Both D (H12/a11) and d (H11 / ≥ d₁) stay non-centering with generous radial clearance so all contact occurs strictly along tooth flanks b.',
          },
        },
      },
    },
    gears: {
      title: 'Cylindrical Gear Tolerances (TCVN 1067-84)',
      subtitle: '4-Norm precision lookup (Kinematic, Smoothness, Tooth Contact & Backlash) from Tables 7.7 – 7.24',
      standardRef: 'TCVN 1067-84 · GOST 1643-81',
      unitLabel: 'Units',
      moduleLabel: 'Module m (mm)',
      teethLabel: 'Teeth z',
      pitchDiaLabel: 'Pitch Dia. d',
      overrideDiaLabel: 'Custom d',
      faceWidthLabel: 'Face Width b (mm)',
      centerDistLabel: 'Center Dist. a_w (mm)',
      gradeModeLabel: 'Accuracy Grades (6–9)',
      uniformMode: 'Uniform (e.g. 7)',
      mixedMode: 'Mixed (K-S-C)',
      uniformGradeLabel: 'Accuracy Grade',
      kinematicGradeShort: 'Kinematic (K)',
      smoothnessGradeShort: 'Smoothness (S)',
      contactGradeShort: 'Contact (C)',
      backlashClassLabel: 'Backlash Class (A–H)',
      backlashTolLabel: 'Backlash Tol. Class',
      matchingDefault: 'Matching',
      gradeRuleHint: 'TCVN 1067-84 rule: K−2 ≤ S ≤ K+1 and S−1 ≤ C ≤ S+1',
      gradeRuleViolation: 'Mixed grade combination outside TCVN 1067-84 limits (K−2 ≤ S ≤ K+1, S−1 ≤ C ≤ S+1).',
      backlashUnsupportedWarn: 'Selected Backlash Class (H/E/D) is only tabulated for finer smoothness grades in Tables 7.17–7.23.',
      cadCalloutTitle: 'TCVN 1067-84 Drawing Designation',
      compactCallout: 'Standard Drawing Callout',
      fullCallout: 'Explicit 3-Norm Callout',
      copyCallout: 'Copy Callout',
      copied: 'Copied',
      notSpecified: 'N/A',
      norm1Title: '1. Kinematic Accuracy',
      norm1Subtitle: 'Tables 7.7 & 7.8 — 1-revolution transmission error',
      norm2Title: '2. Smoothness of Operation',
      norm2Subtitle: 'Table 7.9 — High-frequency noise & dynamic impact',
      norm3Title: '3. Tooth Contact & Alignment',
      norm3Subtitle: 'Tables 7.12 & 7.13 — Load distribution along flank',
      norm4Title: '4. Backlash & Center Distance',
      norm4Subtitle: 'Tables 7.16 – 7.24 — Side clearance & tooth thickness',
      metrics: {
        fr: 'Radial Runout (Fr)',
        fp: 'Cumulative Pitch Error (Fp)',
        fiSingleKin: "Tangential Composite (Fi' = Fp+ff)",
        fiDoubleKin: 'Radial Composite 1-Rev (Fi")',
        fvw: 'Span Variation (Fvw)',
        fc: 'Tooth Rolling Error (Fc)',
        fpt: 'Pitch Deviation (±fpt)',
        fpb: 'Base Pitch Deviation (±fpb)',
        ff: 'Profile Error (ff)',
        fiSingleSmooth: "Tooth-to-Tooth Tangential (fi')",
        fiDoubleSmooth: 'Tooth-to-Tooth Radial (fi")',
        fBeta: 'Helix / Alignment Error (Fβ)',
        fx: 'Axis Parallelism Error (fx)',
        fy: 'Axis Skew Error (fy)',
        fpxn: 'Axial Pitch Error (±Fpxn)',
        fk: 'Contact Line Error (Fk)',
        jnMin: 'Min Guaranteed Backlash (jn min)',
        fa: 'Center Distance Dev. (±fa)',
        eHs: 'Min Profile Shift (-EHs)',
        tH: 'Profile Shift Tol. (TH)',
        eCs: 'Min Tooth Thickness Dev. (-Ecs)',
        tC: 'Tooth Thickness Tol. (Tc)',
        eWe: 'Min Span Dev. Single (-EWe)',
        eWme: 'Min Mean Span Dev. (-EWme)',
        tWm: 'Mean Span Tol. (Twm)',
        tW: 'Single Span Tol. (Tw)',
      },
      contactPatchTitle: 'Min Total Contact Patch (Table 7.13)',
      contactPatchLength: 'Tooth Length',
      contactPatchHeight: 'Tooth Height',
      svgTitle: 'Cylindrical Gear Metrology Schematic',
      svgSubtitle: 'Live annotations for Fr, ±fpt, ff, jn min, Fβ & active tooth contact patch',
      svgPitchCircle: 'Pitch Circle Ød',
      svgBacklash: 'Backlash jn min',
      svgToothFlank: 'Tooth Flank (b)',
      svgContactArea: 'Contact Patch',
      backlashClassDesc: {
        H: 'Zero min backlash (jn min = 0) — Precision reversing / indexing drives',
        E: 'Very small backlash — High-accuracy machine-tool drives',
        D: 'Reduced backlash — Precision gearboxes & servo reducers',
        C: 'Moderate-small backlash — Automotive & precision industrial drives',
        B: 'Normal standard backlash — General industrial gearboxes & reducers',
        A: 'Large backlash — High thermal expansion, heavy / agricultural machinery',
      },
      applicationTitle: 'Application & Process Guidance (Table 7.14)',
      speedLimitLabel: 'Max Pitch Velocity',
      roughnessLabel: 'Flank Roughness',
      efficiencyLabel: 'Min Efficiency',
      gradeBadgePrefix: 'Grade',
      processLabel: 'Process:',
      gradeApps: {
        6: {
          title: 'Grade 6 — High-Speed Precision Gears',
          applications: 'High-speed low-noise drives, aerospace, automotive transmissions, precision machine-tool spindles & indexing mechanisms.',
          machining: 'Precision hobbing/shaping followed by careful profile/generating grinding or precision shaving.',
        },
        7: {
          title: 'Grade 7 — Standard Precision Industrial Drives',
          applications: 'Medium-high speed reducers, automotive & tractor gearboxes, machine-tool feed drives, general precision power transmission.',
          machining: 'Precision hobbing on accurate gear machines; hardened gears require final grinding, shaving, or lapping.',
        },
        8: {
          title: 'Grade 8 — General Engineering Gearboxes',
          applications: 'General-purpose industrial reducers, cranes & hoists, conveyors, standard machine tools (non-indexing), heavy trucks.',
          machining: 'Standard hobbing or gear shaping (no grinding required unless heat-treated and distorted).',
        },
        9: {
          title: 'Grade 9 — Low-Speed / Heavy-Duty Machinery',
          applications: 'Low-speed agricultural machinery, mining winches, coarse open gears, and non-critical auxiliary drives.',
          machining: 'Any standard gear cutting method; no special flank finishing required.',
        },
      },
      inspectionTitle: 'Shop-Floor Inspection & Span Measurement (W)',
      spanCalcTitle: 'Base Tangent Span Reference (α = 20°, x = 0 Spur)',
      spanTeethLabel: 'Spanned Teeth (k)',
      spanNominalLabel: 'Nominal Span (W)',
      spanLimitsLabel: 'Target Span Range (W − EWe − Tw .. W − EWe)',
      inspectionTips: [
        'Use a disc micrometer (panme đo pháp tuyến chung) over k teeth to measure span W at 3–4 angular positions: the average verifies -EWme ± Twm and the max−min spread directly checks Fvw!',
        'Use a double-flank gear roll tester (máy kiểm tra ăn khớp hai phía) against a master gear to verify Fi" (1-revolution) and fi" (tooth-to-tooth) rapidly on the production line.',
        'Apply Prussian blue (bột màu xanh) to pinion flanks and roll under light load to inspect the Tooth Contact Patch against Table 7.13 minimum length % × height %.',
      ],
    },
    footer: {
      reference: 'Compliant with ISO 286-1/2, TCVN 2244-99, ISO 2768-1, TCVN 4216, TCVN 2324-78 & TCVN 1067-84.',
      precisionNote: 'All deviations computed in µm and formatted with exact standard rounding.',
    },
    guide: {
      title: 'Quick User Guide',
      subtitle: 'Complete walkthrough of all 6 mechanical engineering & metrology modules',
      dontShowAgain: "Don't show automatically on startup",
      startUsingBtn: 'Start Using App',
      prevBtn: 'Previous',
      nextBtn: 'Next',
      openTabBtn: 'Open this tab',
      closeAria: 'Close user guide',
      sectionTabs: [
        '1. Callout Basics',
        '2. ISO 286 Fits',
        '3. ISO 2768-1',
        '4. Gauge Blocks',
        '5. GD&T 3D (14)',
        '6. Keys & Splines',
        '7. Gears',
      ],
      s1: {
        heading: 'Quick Start & Reading an ISO Fit Callout',
        intro:
          'Every ISO 286 fit pairs an internal feature (Hole, UPPERCASE) with an external feature (Shaft, lowercase) around one shared Nominal Size.',
        anatomyTitle: 'Callout Anatomy Example',
        nominalTitle: 'Nominal Size (D)',
        nominalDesc: 'Basic shared diameter in mm (1 – 3150 mm) used to determine the ISO diameter step.',
        holeTitle: 'Hole Tolerance Zone',
        holeDesc: 'UPPERCASE letter = Hole. "H" sets position (EI = 0); "7" sets IT7 accuracy width.',
        shaftTitle: 'Shaft Tolerance Zone',
        shaftDesc: 'lowercase letter = Shaft. "g" sets position (below 0); "6" sets IT6 accuracy width.',
        glossaryTitle: 'Essential Metrology Symbols',
        glossary: [
          { code: 'ES / EI', title: 'Hole Upper / Lower Dev.', desc: 'Maximum (Dmax) & minimum (Dmin) offsets from nominal.' },
          { code: 'es / ei', title: 'Shaft Upper / Lower Dev.', desc: 'Maximum (dmax) & minimum (dmin) offsets from nominal.' },
          { code: 'Smax / Smin', title: 'Clearance Limits', desc: 'Positive gap when Hole is larger than Shaft (Clearance Fit).' },
          { code: 'Nmax / Nmin', title: 'Interference Limits', desc: 'Press overlap when Shaft is larger than Hole (Interference Fit).' },
          { code: 'H vs h', title: 'Hole Basis vs Shaft Basis', desc: 'Hole Basis (H) keeps hole fixed at 0 (most common); Shaft Basis (h) fixes shaft at 0.' },
        ],
      },
      s2: {
        heading: 'Tab 1 — ISO 286 Fits, Probability & Workshop Tools',
        intro:
          'Beyond instant limit tables and CAD copy callouts, Tab 1 includes four built-in engineering tools for both beginners and shop-floor inspectors:',
        cards: [
          {
            key: 'wizard',
            title: 'Fit Selection Wizard',
            desc: 'Not sure which ISO letters to pick? Click "Fit Wizard" to answer 2 plain-language questions (motion & disassembly frequency) and apply a recommended fit in one click.',
          },
          {
            key: 'prob',
            title: 'Transition Fit 6σ Probability',
            desc: 'Automatically appears for transition fits (H7/k6, H7/m6, H7/n6). Read the Bell Curve to see exact Clearance % vs. Interference % across production batches.',
          },
          {
            key: 'checker',
            title: 'Measured Part Go / No-Go Checker',
            desc: 'Enter real caliper or micrometer readings (Dmeas, dmeas in mm) to get instant PASS / UNDERSIZE / OVERSIZE badges, actual assembled clearance, and live markers on the SVG chart.',
          },
          {
            key: 'machining',
            title: 'Assembly & Machining Feasibility',
            desc: 'Checks whether hand assembly, mallet, press, or thermal shrink fit is needed, and maps the tightest IT grade to shop processes (e.g., IT5–IT6 needs grinding, not standard drilling or 3D printing).',
          },
        ],
      },
      s3: {
        heading: 'Tab 2 — ISO 2768-1 General Tolerances',
        intro:
          'Instead of cluttering CAD drawings with tolerances on every single non-critical dimension, specify a single title-block class (e.g., ISO 2768-m) for untoleranced linear, chamfer/radius, and angular dimensions:',
        mostCommonTag: 'Most Common',
        classes: [
          { code: 'f', name: 'Fine', desc: 'Precision CNC machining, tight jigs, and instrument housings.' },
          { code: 'm', name: 'Medium', desc: 'Default general machine-shop milling and turning standard.' },
          { code: 'c', name: 'Coarse', desc: 'Sheet metal bending, welded frames, and rough fabrication.' },
          { code: 'v', name: 'Very Coarse', desc: 'Sand castings, heavy forgings, and flame-cut structural parts.' },
        ],
        tip: 'Enter any untoleranced dimension in mm and pick Linear, Chamfer/Radius, or Angular (shorter side length) to highlight the exact permissible ± deviation.',
      },
      s4: {
        heading: 'Tab 3 — Metric Gauge Block Stack (M88/1 & M88/2)',
        intro:
          'Build minimum-block wrung stacks for calibrated 88-piece metric gauge block sets (ISO 3650) with exact 0.0001 mm integer math and visual steel block diagrams.',
        m1Title: 'Set M88/1 (88 pcs)',
        m1Desc: 'Fine decimal series starts at 1.001–1.009 mm & 1.01–1.49 mm — best for smaller dimensions down to ~1–3 mm.',
        m2Title: 'Set M88/2 (88 pcs)',
        m2Desc: 'Fine decimal series starts at 2.001–2.009 mm & 2.01–2.49 mm — thicker, more wear-resistant fine blocks.',
        quickFillTitle: 'One-Click Quick-Fill from Tab 1',
        quickFillDesc:
          'Use the Dmax, Dmin, dmax, and dmin chips synced directly from your active ISO 286 fit to build Go/No-Go master reference stacks instantly (any multiple of 0.0005 mm).',
        metrologyTip:
          'Metrology rule: eliminate decimal digits right-to-left (0.0005 → 0.001 → 0.01 → 0.5 → 10) to keep stacks ≤ 5 unique blocks without ever repeating a block.',
      },
      s5: {
        heading: 'Tab 4 — Interactive GD&T 3D Visualizer (All 14 Symbols)',
        intro:
          'Explore all 14 ISO 1101 / ASME Y14.5 geometric tolerances in real-time Three.js 3D with translucent cyan tolerance zones, gold Datum references, and live PASS/FAIL violation highlighting:',
        groups: [
          { name: 'Form (4)', symbols: '⏥  ⎯  ○  ⌭', datum: 'No Datum', desc: 'Flatness, Straightness, Circularity, Cylindricity.' },
          { name: 'Profile (2)', symbols: '⌒  ⌓', datum: 'Free or Datum A', desc: 'Profile of a Line & Surface with toggleable Datum A.' },
          { name: 'Orientation (3)', symbols: '∥  ⊥  ∠', datum: 'Datum A Req.', desc: 'Parallelism (0°), Perpendicularity (90°), Angularity (45°).' },
          { name: 'Location (3)', symbols: '⌖  ◎  ⌯', datum: 'Datum A|B|C / A', desc: 'Position (∅t), Concentricity (∅t), Symmetry.' },
          { name: 'Runout (2)', symbols: '↗  ⌰', datum: 'Datum Axis A', desc: '360° spinning shaft + live 3D dial indicator (FIM / TIR).' },
        ],
        controlsTitle: '3D Controls & Pass/Fail Testing',
        controlsList: [
          'Drag on the 3D canvas to orbit; scroll or pinch to zoom; use Reset View or Auto-Rotate anytime.',
          'Drag the Actual Surface Error (e) slider past Tolerance Zone (t) — any region poking outside the cyan zone immediately turns bright red (FAIL).',
          'In Runout mode, use Play / Pause 360° and watch the live Dial Indicator (FIM / TIR) needle track surface peaks and valleys.',
        ],
        exaggerationNote:
          'Note: 3D surface deformations are visually exaggerated so micrometer-scale errors are easy to see and inspect.',
      },
      s6: {
        heading: 'Tab 5 — Parallel Keys & Straight-Sided Splines',
        intro:
          'Look up standardized keyway and spline geometries directly from TCVN 4216–4218 & TCVN 2324-78 tables, with exact ISO 286 µm fit math and procedural cross-section diagrams:',
        keyTitle: 'Parallel Keys (Then bằng)',
        keyDesc:
          'Enter shaft diameter d (6 – 500 mm) and choose Free (H9/D10), Normal (N9/JS9), or Tight (P9/P9) fit to get b×h, groove depths t₁/t₂ (+0.1/+0.2/+0.3 mm), drawing dimensions (d−t₁, d+t₂), and both Shaft–Key & Hub–Key width fits.',
        splineTitle: 'Straight-Sided Splines (Then hoa răng chữ nhật)',
        splineDesc:
          'Select Light, Medium, or Heavy series and standard size (z × d × D), then choose Centering on D, d, or b and Sliding vs. Fixed assembly to compute exact D, d, and b limits plus a one-click TCVN CAD designation.',
        centeringTip:
          'Engineering rule of thumb: center on outer diameter D for economical unhardened broached hubs; switch to inner diameter d when the hub must be heat-treated (> 40 HRC) and finish-ground after quenching.',
      },
      s7: {
        heading: 'Tab 6 — Cylindrical Gear Tolerances (TCVN 1067-84 / GOST 1643-81)',
        intro:
          'Enter module m, tooth count z (auto-computing d = m·z), face width b, and center distance a_w to look up all 4 standard gear tolerance norms directly from Tables 7.7–7.24:',
        norms: [
          { title: '1. Kinematic Accuracy (Fr, Fp, Fi\', Fvw)', desc: 'Controls cumulative rotational accuracy over one full gear revolution (Tables 7.7 & 7.8).' },
          { title: '2. Smoothness (±fpt, ±fpb, ff, fi\')', desc: 'Controls tooth-to-tooth meshing impact, vibration, and high-speed noise (Table 7.9).' },
          { title: '3. Tooth Contact (Fβ, fx, fy & Patch %)', desc: 'Controls helix alignment and minimum flank contact area % length × % height (Tables 7.12 & 7.13).' },
          { title: '4. Backlash (Classes A–H, jn min, ±fa, Ecs/EWme)', desc: 'Ensures lubrication film & thermal clearance plus disc-micrometer span W limits (Tables 7.16–7.24).' },
        ],
        ruleTip:
          'Mixed accuracy grades (e.g., 8-7-7-C) follow the TCVN 1067-84 rule: Smoothness S can be at most 2 grades finer or 1 coarser than Kinematic K (K−2 ≤ S ≤ K+1), and Contact C within ±1 grade of S.',
      },
    },
  },
  vi: {
    appTitle: 'Máy tính Dung sai & Lắp ghép ISO 286',
    appSubtitle: 'Công cụ Kỹ thuật Cơ khí Chính xác (TCVN 2244-99)',
    standardBadge: 'ISO 286-1/286-2 · TCVN 2244-99',
    tabs: {
      iso286: 'Dung sai & Lắp ghép ISO 286',
      iso2768: 'Dung sai chung ISO 2768-1',
      gaugeBlocks: 'Tổ hợp Căn mẫu',
      gdt3d: 'Dung sai Hình học 3D',
      keysSplines: 'Then bằng & Then hoa',
      gears: 'Dung sai Bánh răng',
    },
    theme: {
      dark: 'Tối',
      light: 'Sáng',
      guideBtn: 'Hướng dẫn',
    },
    controls: {
      nominalDiameter: 'Kích thước danh nghĩa (D)',
      diameterRangeHint: 'Phạm vi hợp lệ: 1 – 3150 mm',
      diameterError: 'Vui lòng nhập đường kính danh nghĩa từ 1 đến 3150 mm.',
      stepLabel: 'Khoảng kích thước',
      toleranceFactor: 'Hệ số dung sai',
      fitSystem: 'Hệ thống lắp ghép',
      holeBasis: 'Hệ thống Lỗ (H)',
      shaftBasis: 'Hệ thống Trục (h)',
      customBasis: 'Hỗn hợp',
      holeClass: 'Miền dung sai Lỗ',
      shaftClass: 'Miền dung sai Trục',
      letter: 'Sai lệch cơ bản',
      grade: 'Cấp chính xác',
      units: 'Đơn vị hiển thị',
      preferredFits: 'Lắp ghép ưu tiên ISO',
      fitWizardBtn: 'Trợ lý chọn kiểu lắp',
      swapBasisHint: 'Tự động đổi miền cơ sở',
    },
    fitTypes: {
      clearance: {
        label: 'Lắp lỏng (Có độ hở)',
        short: 'LẮP LỎNG',
        desc: 'Đường kính lỗ luôn lớn hơn hoặc bằng đường kính trục (Smin ≥ 0).',
      },
      transition: {
        label: 'Lắp trung gian',
        short: 'TRUNG GIAN',
        desc: 'Tùy kích thước thực tế sau gia công có thể xuất hiện độ hở hoặc độ dôi.',
      },
      interference: {
        label: 'Lắp chặt (Có độ dôi)',
        short: 'LẮP CHẶT',
        desc: 'Đường kính trục luôn lớn hơn hoặc bằng đường kính lỗ (Nmin ≥ 0).',
      },
    },
    chart: {
      title: 'Sơ đồ Miền Dung sai',
      subtitle: 'Tự động căn tỷ lệ theo Đường không (0 µm)',
      zeroLine: 'ĐƯỜNG KHÔNG (0)',
      holeZone: 'LỖ (HOLE)',
      shaftZone: 'TRỤC (SHAFT)',
      nominal: 'Danh nghĩa Ø',
      clearanceLabel: 'Độ hở',
      interferenceLabel: 'Độ dôi',
      deltaRuleBadge: 'Áp dụng quy tắc Δ',
      measuredHoleMarker: 'Dđo',
      measuredShaftMarker: 'dđo',
      offScale: 'Ngoài thang đo',
    },
    results: {
      holeDetails: 'Thông số Lỗ',
      shaftDetails: 'Thông số Trục',
      fitAnalysis: 'Phân tích Lắp ghép',
      upperDev: 'Sai lệch trên',
      lowerDev: 'Sai lệch dưới',
      maxLimit: 'KT lớn nhất',
      minLimit: 'KT nhỏ nhất',
      toleranceWidth: 'Dung sai',
      meanSize: 'KT trung bình',
      maxClearance: 'Độ hở lớn nhất (Smax)',
      minClearance: 'Độ hở nhỏ nhất (Smin)',
      maxInterference: 'Độ dôi lớn nhất (Nmax)',
      minInterference: 'Độ dôi nhỏ nhất (Nmin)',
      fitTolerance: 'Dung sai lắp ghép (Tf)',
      cadCalloutsTitle: 'Ký hiệu Ghi bản vẽ CAD',
      copy: 'Sao chép',
      copied: 'Đã chép',
      copyBoth: 'Chép cả cặp lắp',
      workshopNotesTitle: 'Ghi chú Kỹ thuật & Xưởng gia công',
      typicalApplications: 'Ứng dụng điển hình',
      assemblyMethod: 'Phương pháp lắp ráp',
      assemblyBadges: {
        hand: 'Lắp bằng tay',
        mallet: 'Búa mềm / Cảo',
        press: 'Máy ép thủy lực',
        shrink: 'Lắp co nhiệt',
      },
      shrinkFitAdvisory:
        'Độ dôi lớn (Nmax > 0.001·D): nên áp dụng lắp co nhiệt — gia nhiệt lỗ (moay-ơ) hoặc làm lạnh trục (đá khô / nitơ lỏng) để tránh xước bề mặt và quá tải lực ép.',
      manufacturingTitle: 'Khả năng gia công',
      tightestGradeLabel: 'Cấp chặt nhất',
      machiningProcesses: {
        ultra_precision: {
          range: 'IT1 – IT4',
          process: 'Mài nghiền siêu tinh, mài tọa độ hoặc gia công dưỡng chuẩn',
        },
        grinding: {
          range: 'IT5 – IT6',
          process: 'Mài tinh, mài khôn hoặc mài nghiền',
        },
        fine_cnc: {
          range: 'IT7 – IT8',
          process: 'Tiện tinh, doa hoặc khoét CNC',
        },
        standard: {
          range: 'IT9 – IT11',
          process: 'Tiện, phay hoặc khoan thông thường',
        },
        rough: {
          range: 'IT12+',
          process: 'Gia công thô, đúc hoặc in 3D tiêu chuẩn',
        },
      },
      precisionWarningBadge: 'Không đạt được bằng khoan thường hay in 3D',
      standardNoteTitle: 'Lưu ý phạm vi tiêu chuẩn',
      warnings: {
        non_standard_grade_above_500:
          'ISO 286-1 quy định bảng chuẩn IT6–IT18 cho D > 500 mm; các cấp IT1–IT5 trên 500 mm được ngoại suy.',
        j_non_standard_use_js:
          'ISO 286-1 khuyến nghị dùng miền đối xứng JS / js ngoài phạm vi j5–j8 (trục), J6–J8 (lỗ) và với D > 500 mm.',
        deviation_extrapolated:
          'Ngoài khoảng đường kính tra bảng chuẩn của ký tự này; tính theo công thức Phụ lục A của ISO 286-1.',
      },
    },
    workshopNotes: {
      loose_running: {
        title: 'Lắp lỏng rộng (Chạy tự do lớn)',
        application:
          'Dung sai chế tạo rộng, môi trường bụi bẩn hoặc giãn nở nhiệt lớn: máy nông nghiệp, khớp quay thô, cơ cấu dẫn hướng đơn giản.',
        assembly: 'Lắp tự do bằng tay với khe hở hướng kính rõ rệt; không đòi hỏi cao về bôi trơn.',
      },
      free_running: {
        title: 'Lắp lỏng chạy tự do',
        application:
          'Trục quay tốc độ cao, ổ trượt chịu tải lớn hoặc cụm máy có chênh lệch nhiệt độ làm việc đáng kể.',
        assembly: 'Lắp nhẹ nhàng bằng tay; tạo không gian cho màng dầu bôi trơn thủy động.',
      },
      close_running: {
        title: 'Lắp lỏng chạy chính xác',
        application:
          'Trục quay chính xác tải trọng và vận tốc trung bình, trục hộp số trong bạc đồng, sống trượt máy công cụ.',
        assembly: 'Lắp dễ dàng bằng tay, đảm bảo khe hở bôi trơn dầu hoặc mỡ ổn định.',
      },
      sliding: {
        title: 'Lắp trượt chính xác',
        application:
          'Không dùng cho chuyển động quay liên tục tốc độ cao; lý tưởng cho bánh răng di trượt, bạc ly hợp, chốt dẫn hướng và con trượt van.',
        assembly: 'Lắp trơn bằng tay, gần như không cảm nhận độ rơ; cần bôi trơn bề mặt trượt.',
      },
      locational_clearance: {
        title: 'Lắp định vị có độ hở',
        application:
          'Chi tiết cố định đòi hỏi độ đồng tâm cao và thường xuyên tháo lắp: vòng định vị đồ gá, đầu kẹp dao, bạc lót tháo nhanh.',
        assembly: 'Lắp vừa khít bằng tay; độ hở tối thiểu bằng 0 giúp định tâm đồng trục chính xác.',
      },
      locational_transition_loose: {
        title: 'Lắp trung gian nhẹ (Định tâm)',
        application:
          'Cần định tâm chính xác, cho phép độ hở nhỏ hoặc độ dôi nhẹ: vòng trong ổ lăn, bánh răng, khớp nối có then truyền mô-men.',
        assembly: 'Lắp bằng lực tay hoặc gõ nhẹ bằng búa cao su/búa đồng; truyền mô-men qua then hoặc then hoa.',
      },
      locational_transition_tight: {
        title: 'Lắp trung gian chặt',
        application:
          'Định tâm cao trong điều kiện rung động hoặc tải đảo chiều: bánh răng tải nặng, puly, vòng ổ bi chịu tải hướng kính.',
        assembly: 'Cần máy ép nhẹ hoặc búa lắp có kiểm soát; ít tháo lắp thường xuyên.',
      },
      locational_interference: {
        title: 'Lắp ép nhẹ (Lắp chặt định vị)',
        application:
          'Mối ghép cứng vững, đồng tâm cao mà không gây ứng suất quá lớn cho lỗ: bạc ép vào thân thép, ống lót, moay-ơ truyền động.',
        assembly: 'Dùng máy ép thủy lực hoặc ép trục vít; vát mép dẫn hướng (15°–30°) và bôi dầu chống xước.',
      },
      medium_drive: {
        title: 'Lắp ép trung bình',
        application:
          'Mối ghép cố định thép–thép truyền mô-men trung bình không cần then, hoặc lắp co nhiệt cho chi tiết gang thành mỏng.',
        assembly: 'Ép thủy lực hoặc lắp nóng/lạnh có kiểm soát nhiệt độ (gia nhiệt lỗ hoặc làm lạnh trục).',
      },
      force_fit: {
        title: 'Lắp ép nặng / Lắp co nhiệt',
        application:
          'Mối ghép không tháo chịu mô-men xoắn rất lớn bằng thép (trục khuỷu lắp ghép, bánh xe đường sắt, khớp nối nặng). Cần kiểm bền ứng suất vòng!',
        assembly: 'Lắp co nhiệt (gia nhiệt cảm ứng + làm lạnh sâu bằng nitơ lỏng) hoặc ép thủy lực lực lớn.',
      },
      generic_clearance: {
        title: 'Lắp lỏng tổng quát',
        application:
          'Luôn đảm bảo độ hở dương giữa lỗ và trục cho chuyển động tương đối, dẫn hướng hoặc tháo lắp nhanh.',
        assembly: 'Lắp bằng tay; kiểm tra khe hở màng dầu và giãn nở nhiệt thực tế.',
      },
      generic_transition: {
        title: 'Lắp trung gian tổng quát',
        application:
          'Cân bằng giữa độ chính xác định tâm đồng trục và khả năng tháo lắp khi bảo trì.',
        assembly: 'Ép tay, gõ búa mềm hoặc dùng máy ép nhẹ tùy kích thước thực tế sau đo kiểm.',
      },
      generic_interference: {
        title: 'Lắp chặt tổng quát',
        application:
          'Tạo lực kẹp hướng kính cố định giữa trục và lỗ để đảm bảo độ cứng vững và truyền lực.',
        assembly: 'Dùng máy ép thủy lực hoặc lắp co nhiệt; kiểm tra chiều dày thành lỗ và giới hạn chảy vật liệu.',
      },
    },
    probability: {
      title: 'Phân tích Xác suất Lắp trung gian',
      subtitle: 'Phân bố thống kê xác suất lắp lỏng và lắp dôi trong loạt chi tiết',
      badge6Sigma: 'Mô hình Chuẩn 6σ',
      clearanceProb: 'Xác suất lắp lỏng (Ps)',
      interferenceProb: 'Xác suất lắp dôi (Pn)',
      meanClearance: 'Độ hở trung bình (Sm)',
      combinedSigma: 'Độ lệch chuẩn (σs)',
      probableMaxClearance: 'Độ hở xác suất (Smax,p)',
      probableMaxInterference: 'Độ dôi xác suất (Nmax,p)',
      interferenceRegion: 'LẮP DÔI (S < 0)',
      clearanceRegion: 'LẮP LỎNG (S > 0)',
      zeroBoundary: '0 (Ranh giới)',
      meanMarker: 'Sm',
      axisLabel: 'Độ hở S',
      assumptionFootnote:
        'Giả thiết phân bố chuẩn 6σ tập trung tại giữa miền dung sai (σD = TD/6, σd = Td/6, giới hạn xác suất ±3σs phủ 99.73%).',
    },
    wizard: {
      title: 'Trợ lý chọn kiểu lắp ISO 286',
      subtitle: 'Trả lời 2 câu hỏi nhanh để tìm kiểu lắp phù hợp nhất cho cụm chi tiết của bạn',
      stepLabel: 'Bước',
      steps: ['Chuyển động tương đối', 'Yêu cầu lắp ráp', 'Đề xuất kiểu lắp'],
      back: 'Quay lại',
      startOver: 'Chọn lại từ đầu',
      close: 'Đóng',
      applyFit: 'Áp dụng kiểu lắp',
      step1Question: 'Trục có cần quay hoặc trượt tự do bên trong lỗ không?',
      step1Hint: 'Xác định hai chi tiết có chuyển động tương đối liên tục hay được lắp cố định với nhau.',
      motionYesTitle: 'Có — Quay hoặc trượt liên tục',
      motionYesDesc: 'Ổ trượt, trục quay, bánh răng di trượt, bạc dẫn hướng hoặc piston cần độ hở đảm bảo.',
      motionYesBadge: 'Nhóm Lắp lỏng',
      motionNoTitle: 'Không — Lắp cố định / đứng yên',
      motionNoDesc: 'Moay-ơ, bánh răng, vòng ổ bi, chốt định vị hoặc bạc ép không quay tương đối với nhau.',
      motionNoBadge: 'Định vị / Trung gian / Lắp chặt',
      step2MotionQuestion: 'Bạn cần độ hở chạy và độ chính xác dẫn hướng ở mức nào?',
      step2MotionHint: 'Độ hở càng nhỏ thì dẫn hướng càng chính xác nhưng đòi hỏi gia công tinh và bôi trơn tốt hơn.',
      step2StationaryQuestion: 'Tần suất tháo lắp và mức tải trọng của mối ghép như thế nào?',
      step2StationaryHint: 'Chọn nhóm tần suất tháo lắp và kiểu lắp phù hợp nhất bên dưới.',
      stationaryGroups: {
        frequent: {
          title: 'Tháo lắp thường xuyên bằng tay (Định vị)',
          desc: 'Dễ tháo lắp không cần dụng cụ nhưng vẫn giữ đồng tâm chính xác.',
        },
        occasional: {
          title: 'Thỉnh thoảng tháo lắp bằng búa mềm / cảo (Định tâm chính xác)',
          desc: 'Phổ biến nhất cho bánh răng, puly, khớp nối và ổ lăn.',
        },
        permanent: {
          title: 'Lắp cố định lâu dài / truyền mô-men xoắn lớn',
          desc: 'Lắp ép hoặc co nhiệt, chịu tải lớn mà không cần then.',
        },
      },
      step3Title: 'Kiểu lắp ISO 286 đề xuất',
      step3Subtitle: 'Xem lý do kỹ thuật dễ hiểu và giá trị giới hạn thực tế theo đường kính danh nghĩa hiện tại.',
      whyItFits: 'Tại sao kiểu lắp này phù hợp với nhu cầu của bạn',
      examplesLabel: 'Ứng dụng thực tế điển hình',
      assemblyTipLabel: 'Mẹo gia công & lắp ráp tại xưởng',
      previewAtNominal: 'Xem trước theo đường kính danh nghĩa hiện tại',
      options: {
        'H11/c11': {
          name: 'Lắp lỏng rộng (Chạy tự do lớn)',
          shortDesc: 'Độ hở lớn cho môi trường bụi bẩn, gỉ sét, dung sai thô hoặc giãn nở nhiệt cao.',
          reason:
            'Tạo khe hở dương lớn giúp trục vẫn quay/trượt trơn tru ngay cả khi gia công cấp thấp, giãn nở nhiệt lớn hoặc dính bụi bẩn.',
          examples: 'Khớp bản lề máy nông nghiệp, cơ cấu cần gạt thô, trục ngoài trời dễ ăn mòn.',
          assemblyTip: 'Lắp tự do hoàn toàn bằng tay; chi phí gia công thấp trên máy tiện/khoan thông thường.',
        },
        'H9/d9': {
          name: 'Lắp lỏng chạy tự do',
          shortDesc: 'Độ hở ổn định cho trục quay tốc độ cao, ổ trượt tải lớn và chênh lệch nhiệt độ.',
          reason:
            'Đảm bảo không gian cho màng dầu bôi trơn thủy động đầy đủ và bù giãn nở nhiệt mà không gây bó kẹt.',
          examples: 'Trục quay tốc độ cao, ổ trượt tải nặng, bạc động cơ điện và trục bơm công nghiệp.',
          assemblyTip: 'Lắp tự do bằng tay; cần đảm bảo cấp dầu hoặc mỡ bôi trơn liên tục.',
        },
        'H8/f7': {
          name: 'Lắp lỏng chạy chính xác',
          shortDesc: 'Chuyển động quay êm và chính xác ở tốc độ và tải trọng trung bình.',
          reason:
            'Cân bằng tốt giữa độ chính xác dẫn hướng hướng kính và khe hở bôi trơn ổn định trong điều kiện làm việc tiêu chuẩn.',
          examples: 'Trục hộp số trong bạc đồng, trục vít me máy công cụ, trục chính tốc độ vừa và cơ cấu dẫn hướng.',
          assemblyTip: 'Lắp dễ dàng bằng tay; thường doa/tiện tinh lỗ kết hợp với trục tiện tinh hoặc mài.',
        },
        'H7/g6': {
          name: 'Lắp trượt chính xác',
          shortDesc: 'Độ hở rất nhỏ để dẫn hướng chính xác, gần như không cảm nhận độ rơ.',
          reason:
            'Giữ độ hở tối thiểu nhỏ nhất có thể để chi tiết trượt/xoay mượt mà không bị đảo, đồng thời đảm bảo không bao giờ kẹt chặt.',
          examples: 'Bánh răng di trượt hộp số, ống ly hợp, chốt dẫn hướng khuôn, con trượt van thủy lực và đồ gá.',
          assemblyTip: 'Lắp trơn bằng tay với lớp dầu mỏng; không khuyến nghị cho chuyển động quay tốc độ cao liên tục.',
        },
        'H7/h6': {
          name: 'Lắp định vị có độ hở',
          shortDesc: 'Lắp vừa khít bằng tay (Smin = 0), tối ưu cho chi tiết tháo lắp thường xuyên.',
          reason:
            'Đảm bảo không bao giờ bị dôi (Smin = 0) nhưng vẫn giữ độ đồng trục rất cao cho các cụm chi tiết hay phải tháo ra bảo trì.',
          examples: 'Vòng định vị đồ gá, đầu kẹp dao thay nhanh, bạc định vị tháo lắp thường xuyên.',
          assemblyTip: 'Lắp vừa khít bằng tay không cần búa; vát mép và làm sạch ba via để lắp vào nhẹ nhàng.',
        },
        'H7/js6': {
          name: 'Lắp định vị đối xứng nhẹ',
          shortDesc: 'Miền dung sai cân bằng quanh đường 0, định tâm rất khít với lực lắp tay nhẹ.',
          reason:
            'Dung sai trục phân bố đối xứng hai bên đường 0 giúp tăng độ đồng tâm hơn H7/h6 trong khi vẫn rất dễ tháo lắp.',
          examples: 'Mặt bích khớp nối chính xác, thân ổ lăn tải nhẹ, cụm gá thiết bị đo và quang học.',
          assemblyTip: 'Lắp bằng lực ấn tay chắc hoặc gõ nhẹ bằng búa cao su.',
        },
        'H7/k6': {
          name: 'Lắp trung gian nhẹ (Định tâm)',
          shortDesc: 'Định tâm chính xác cho bánh răng, khớp nối có then và vòng trong ổ lăn.',
          reason:
            'Triệt tiêu độ rơ không mong muốn khi chịu tải trong khi độ dôi đủ nhẹ để tháo ra bằng cảo tiêu chuẩn khi bảo trì.',
          examples: 'Vòng trong ổ bi thông dụng, bánh răng có then, puly đai răng và bánh đà.',
          assemblyTip: 'Lắp bằng búa cao su/búa đồng hoặc máy ép tay nhẹ; truyền mô-men xoắn bằng then hoặc then hoa.',
        },
        'H7/m6': {
          name: 'Lắp trung gian chặt',
          shortDesc: 'Xác suất lắp dôi cao hơn cho môi trường rung động, va đập hoặc tải hướng kính lớn.',
          reason:
            'Dịch miền trục sâu hơn vào vùng dôi giúp giữ đồng tâm cực kỳ ổn định dưới rung động nhưng vẫn có thể tháo khi đại tu.',
          examples: 'Bánh răng chịu tải nặng, puly tốc độ cao, cổ trục lắp ổ bi tải nặng và nhông trục cam.',
          assemblyTip: 'Dùng máy ép trục vít hoặc gõ có kiểm soát kèm dầu bôi trơn nhẹ; tháo bằng cảo chuyên dụng.',
        },
        'H7/p6': {
          name: 'Lắp ép nhẹ (Lắp chặt định vị)',
          shortDesc: 'Đảm bảo luôn có độ dôi cho mối ghép cứng vững mà không gây ứng suất quá lớn.',
          reason:
            'Cam kết độ dôi dương cho mọi chi tiết trong loạt sản xuất, chống xoay trượt cho bạc và ống lót trong thân thép/gang.',
          examples: 'Bạc đồng ép vào thân thép, ống lót cứng, vành bánh răng và moay-ơ trục động cơ.',
          assemblyTip: 'Dùng máy ép thủy lực hoặc ép trục vít; vát mép dẫn hướng 15°–30° và bôi dầu chống xước bề mặt.',
        },
        'H7/s6': {
          name: 'Lắp ép trung bình / Lắp co nhiệt',
          shortDesc: 'Lực kẹp hướng kính rất lớn cho mối ghép cố định truyền mô-men không cần then.',
          reason:
            'Tạo áp suất tiếp xúc lớn giúp truyền trực tiếp mô-men xoắn cao qua lực ma sát trên các chi tiết thép dày.',
          examples: 'Khớp nối thép cố định, moay-ơ bánh răng tải nặng, chốt trục khuỷu và rô-to mô-men lớn.',
          assemblyTip: 'Ưu tiên lắp co nhiệt (gia nhiệt lỗ / làm lạnh trục) hoặc ép thủy lực lực lớn; nhớ kiểm bền ứng suất vòng!',
        },
      },
    },
    checker: {
      title: 'Kiểm tra Đạt / Không đạt (Go / No-Go)',
      subtitle: 'Nhập kích thước đo thực tế (mm) để đối chiếu với giới hạn ISO',
      clear: 'Xóa',
      holeInputLabel: 'Đường kính Lỗ đo (Dmeas)',
      shaftInputLabel: 'Đường kính Trục đo (dmeas)',
      limitsLabel: 'Giới hạn',
      passBadge: 'ĐẠT',
      undersizeBadge: 'NHỎ HƠN GIỚI HẠN',
      oversizeBadge: 'LỚN HƠN GIỚI HẠN',
      withinTolerance: 'Cách giới hạn gần nhất',
      overMaxLabel: 'vượt',
      underMinLabel: 'dưới',
      devFromNominal: 'Sai lệch',
      actualFitTitle: 'Lắp ghép thực tế (Sactual = Dmeas − dmeas)',
      actualClearance: 'Độ hở thực tế',
      actualInterference: 'Độ dôi thực tế',
      actualZeroFit: 'Tiếp xúc không độ hở (0)',
      enterPrompt: 'Nhập giá trị đo thực tế của Lỗ và/hoặc Trục để hiển thị dấu kiểm tra trực tiếp trên sơ đồ.',
    },
    iso2768: {
      title: 'Dung sai chung ISO 2768-1',
      subtitle: 'Sai lệch giới hạn cho kích thước dài, bán kính lượn/vát mép và kích thước góc không ghi dung sai',
      standardRef: 'ISO 2768-1:1989 · TCVN 2263-1:2007',
      categoryLinear: 'Kích thước dài',
      categoryChamfer: 'Bán kính lượn & Vát mép',
      categoryAngular: 'Kích thước góc',
      dimensionInputLinear: 'Kích thước dài danh nghĩa (mm)',
      dimensionInputChamfer: 'Bán kính R / Chiều cao vát mép (mm)',
      dimensionInputAngular: 'Chiều dài cạnh ngắn hơn của góc (mm)',
      toleranceClass: 'Cấp dung sai chung',
      classes: {
        f: { name: 'f — Tinh (Fine)', desc: 'Gia công CNC chính xác, chi tiết dụng cụ đo' },
        m: { name: 'm — Trung bình (Medium)', desc: 'Gia công cơ khí tiêu chuẩn (phổ biến nhất)' },
        c: { name: 'c — Thô (Coarse)', desc: 'Gia công tấm, kết cấu hàn & phay thô' },
        v: { name: 'v — Rất thô (Very Coarse)', desc: 'Phôi đúc, rèn & kết cấu thép nặng' },
      },
      permissibleDeviation: 'Sai lệch cho phép',
      activeRange: 'Khoảng kích thước',
      notApplicable: 'Không quy định (phải ghi dung sai trực tiếp)',
      outOfRange: 'Ngoài phạm vi tiêu chuẩn ISO 2768-1',
      minLimit: 'Giới hạn dưới',
      maxLimit: 'Giới hạn trên',
      tableRangeHeader: 'Khoảng kích thước danh nghĩa',
      tableAngularHeader: 'Khoảng chiều dài cạnh ngắn',
      calloutExample: 'Ghi chú khung tên bản vẽ',
      noteText:
        'Với kích thước danh nghĩa nhỏ hơn 0.5 mm (kích thước dài hoặc vát mép), ISO 2768-1 yêu cầu ghi trực tiếp dung sai bên cạnh kích thước trên bản vẽ.',
    },
    gaugeBlocks: {
      title: 'Tổ hợp Căn mẫu Đo lường (Gauge Blocks)',
      subtitle: 'Thuật toán chọn ít căn nhất theo phương pháp khử số thập phân từ phải sang trái (Bộ 88 căn M88/1 & M88/2)',
      standardRef: 'ISO 3650 · Bộ 88 Căn mẫu',
      targetDimension: 'Kích thước cần tổ hợp (mm)',
      precisionHint: 'Bội số 0.0005 mm (tối đa 4 chữ số thập phân)',
      setSelectorLabel: 'Chọn Bộ Căn mẫu',
      setM1Label: 'Bộ căn M88/1',
      setM2Label: 'Bộ căn M88/2',
      piecesUnit: 'căn',
      toggleComposition: 'Xem thành phần bộ 88 căn',
      hideComposition: 'Ẩn thành phần bộ căn',
      compositionRange: 'Dải kích thước',
      compositionStep: 'Bước nhảy',
      compositionQty: 'Số lượng',
      compositionTotal: 'Tổng số căn duy nhất',
      quickFillFromFit: 'Điền nhanh từ Kiểu lắp hiện tại',
      examplesLabel: 'Ví dụ mẫu',
      blocksUsed: 'Số căn sử dụng',
      optimalBadge: 'Tối ưu (≤ 5 căn)',
      highCountBadge: '> 5 căn (tăng sai số ghép dính)',
      exactSumVerified: 'Đã kiểm chứng tổng chính xác',
      visualStackTitle: 'Sơ đồ Ghép khối Căn mẫu',
      visualStackSubtitle: 'Các căn mẫu thép chuẩn được ghép dính mặt-với-mặt (mỗi căn dùng tối đa 1 lần)',
      totalLength: 'Tổng dài',
      traceTitle: 'Bảng Khử số Từng bước (Từ phải sang trái)',
      colStep: '#',
      colRemaining: 'Giá trị còn lại (mm)',
      colSelectedBlock: 'Căn mẫu chọn (−)',
      colNewRemainder: 'Còn dư mới',
      colSeries: 'Nhóm căn',
      seriesNames: {
        half_micron: 'Căn cơ sở 0.0005 mm',
        thousandth: 'Nhóm bước 0.001 mm',
        hundredth: 'Nhóm bước 0.01 mm',
        half_mm: 'Nhóm bước 0.5 mm',
        tens_mm: 'Nhóm bước 10 mm',
      },
      errors: {
        invalid_number: 'Vui lòng nhập kích thước mục tiêu hợp lệ theo đơn vị mm.',
        non_positive: 'Kích thước mục tiêu phải lớn hơn 0 mm.',
        invalid_precision:
          'Kích thước phải là bội số chính xác của 0.0005 mm (bước nhỏ nhất của bộ 88 căn mẫu).',
        exceeds_max:
          'Kích thước mục tiêu vượt quá tổng chiều dài tối đa có thể tổ hợp của bộ 88 căn mẫu này.',
        too_small_for_set:
          'Không thể ghép chính xác kích thước nhỏ này bằng bộ căn đang chọn mà không dùng trùng căn (do các căn thập phân bắt đầu từ 1.00x hoặc 2.00x mm).',
      },
      switchSetSuggestion: 'Chuyển sang',
      metrologyTip:
        'Nguyên tắc đo lường chuẩn: ưu tiên ghép tối đa 5 căn mẫu để giảm thiểu sai số màng dầu ghép dính và sai số giãn nở nhiệt.',
    },
    gdt3d: {
      title: 'Mô phỏng 3D Dung sai Hình học (GD&T)',
      subtitle: 'Trọn bộ 14 ký hiệu GD&T (Hình dạng, Biên dạng, Hướng, Vị trí & Độ đảo) — xoay 3D và kiểm tra trực quan',
      standardRef: 'ISO 1101 · TCVN 5906',
      categoryForm: 'Hình dạng',
      categoryProfile: 'Biên dạng',
      categoryOrientation: 'Hướng',
      categoryLocation: 'Vị trí',
      categoryRunout: 'Độ đảo',
      noDatumBadge: 'Không cần mặt chuẩn',
      datumActiveBadge: 'Đang khóa Chuẩn A',
      datumRequiredBadge: 'Bắt buộc có mặt chuẩn A',
      datumAxisRequiredBadge: 'Bắt buộc có trục chuẩn A',
      datumRequiredGenericBadge: 'Bắt buộc có chuẩn',
      orientationDatumNote:
        'Dung sai hướng luôn bắt buộc mặt chuẩn: miền dung sai xanh lam bị khóa chặt góc (0° / 90° / 45°) so với Mặt chuẩn A (màu vàng kim).',
      locationDatumNote:
        'Dung sai vị trí khóa chặt cả tọa độ lẫn phương của miền dung sai xanh lam theo Hệ mặt chuẩn màu vàng kim (A / B / C).',
      runoutDatumNote:
        'Dung sai độ đảo kiểm soát động khi quay chi tiết 360° quanh Trục chuẩn A (bậc ổ trục màu vàng kim): quan sát đồng hồ so chạy theo bề mặt để đo độ đảo toàn phần (FIM / TIR).',
      spinPlay: 'Quay 360°',
      spinPause: 'Dừng 360°',
      dialHudTitle: 'Đồng hồ so (FIM / TIR)',
      dialInstantLabel: 'Đầu dò',
      dialTirLabel: 'TIR',
      referenceLabel: 'Tham chiếu Mặt chuẩn',
      refFree: 'Tự do (Chỉ hình dạng)',
      refDatumA: 'Chuẩn A (Cố định theo đáy)',
      datumExplanationFree:
        'Khi không ghi mặt chuẩn, miền dung sai xanh lam nổi tự do để chỉ kiểm soát hình dạng đường/mặt cong.',
      datumExplanationA:
        'Bổ sung Chuẩn A sẽ khóa chặt vị trí và hướng của miền dung sai so với mặt phẳng đáy màu vàng kim.',
      legendDatumA: 'Chuẩn tham chiếu',
      fcfLabel: 'Khung Dung sai (FCF)',
      toleranceSlider: 'Miền dung sai (t)',
      errorSlider: 'Sai lệch thực tế (e)',
      presetPass: 'ĐẠT',
      presetLimit: 'Sát giới hạn',
      presetFail: 'KHÔNG ĐẠT',
      statusPass: 'ĐẠT',
      statusFail: 'KHÔNG ĐẠT',
      marginLabel: 'Dư an toàn',
      overLabel: 'vượt t',
      autoRotate: 'Tự xoay',
      resetView: 'Đặt lại góc nhìn',
      dragHint: 'Kéo để xoay · Cuộn/chụm để thu phóng',
      exaggerationNote: 'Phóng đại tỷ lệ 3D để dễ quan sát',
      legendZone: 'Miền dung sai (t)',
      legendPass: 'Vùng đạt chuẩn',
      legendFail: 'Vượt miền dung sai (|δ| > t/2)',
      ruleTitle: 'Quy tắc Kỹ thuật',
      inspectionTitle: 'Phương pháp Đo kiểm tại xưởng',
      webglFallback: 'Trình duyệt hiện không hỗ trợ WebGL. Vui lòng bật tăng tốc phần cứng để xem mô phỏng 3D GD&T.',
      tolerances: {
        flatness: {
          name: 'Độ phẳng',
          shortName: 'Độ phẳng',
          zoneSummary: 'Hai mặt phẳng song song cách nhau khoảng t',
          ruleTemplate:
            'Mọi điểm trên bề mặt đỉnh phải nằm hoàn toàn giữa hai mặt phẳng song song cách nhau {t} mm, không phụ thuộc mặt chuẩn.',
          inspectionTip:
            'Cân bằng chi tiết trên bàn máp đá granite bằng 3 kích chỉnh rồi rà đồng hồ so toàn bộ bề mặt (hoặc đo quét trên máy đo tọa độ CMM).',
        },
        straightness: {
          name: 'Độ thẳng yếu tố bề mặt',
          shortName: 'Độ thẳng',
          zoneSummary: 'Hai đường thẳng song song cách nhau t dọc theo đường sinh',
          ruleTemplate:
            'Mỗi đường sinh dọc trục trên bề mặt trụ phải nằm giữa hai đường thẳng song song cách nhau {t} mm.',
          inspectionTip:
            'Đặt trục lên khối V trên bàn máp và kéo đồng hồ so chạy dọc theo đường sinh đỉnh, hoặc kiểm tra bằng thước kiểm cạnh dao kết hợp căn lá.',
        },
        circularity: {
          name: 'Độ tròn',
          shortName: 'Độ tròn',
          zoneSummary: 'Hai đường tròn đồng tâm cách nhau theo bán kính một khoảng t',
          ruleTemplate:
            'Biên dạng tại mọi mặt cắt ngang vuông góc với đường tâm phải nằm giữa hai đường tròn đồng tâm có hiệu bán kính bằng {t} mm.',
          inspectionTip:
            'Đo trên máy đo độ tròn chuyên dụng hoặc CMM. Lưu ý: panme 2 điểm không phát hiện được sai số đa giác 3 cạnh — hãy dùng khối V 60° + đồng hồ so.',
        },
        cylindricity: {
          name: 'Độ trụ',
          shortName: 'Độ trụ',
          zoneSummary: 'Hai mặt trụ đồng trục cách nhau theo bán kính một khoảng t',
          ruleTemplate:
            'Toàn bộ bề mặt trụ ngoài phải đồng thời nằm giữa hai mặt trụ đồng trục cách nhau theo bán kính {t} mm (kiểm soát đồng thời độ tròn, độ thẳng và độ côn).',
          inspectionTip:
            'Đo bằng máy đo độ trụ trục quay hoặc CMM qua nhiều mặt cắt vòng dọc suốt chiều dài chi tiết trong một lần gá kẹp duy nhất.',
        },
        profileLine: {
          name: 'Biên dạng đường',
          shortName: 'Biên dạng đường',
          zoneSummary: 'Hai đường cong song song (±t/2) trên từng mặt cắt 2D',
          ruleTemplate:
            'Mọi đường biên dạng trên từng mặt cắt ngang 2D phải nằm giữa hai đường cong cách đều ±{halfT} mm (tổng bề rộng {t} mm) so với biên dạng lý thuyết.',
          inspectionTip:
            'Đo kiểm bằng máy chiếu biên dạng quang học (Optical comparator), máy đo biên dạng kim rà (Contour tracer) hoặc quét lát cắt 2D trên máy đo tọa độ CMM.',
        },
        profileSurface: {
          name: 'Biên dạng mặt',
          shortName: 'Biên dạng mặt',
          zoneSummary: 'Hai mặt cong 3D song song (±t/2) bao bọc toàn bộ bề mặt',
          ruleTemplate:
            'Mọi điểm trên toàn bộ bề mặt cong 3D phải đồng thời nằm giữa hai mặt bao cách đều {t} mm (±{halfT} mm) so với bề mặt CAD lý thuyết.',
          inspectionTip:
            'Đo kiểm bằng máy đo tọa độ CMM hoặc máy quét quang học 3D, so khớp đám mây điểm thực tế trực tiếp với mô hình CAD gốc (cố định theo mặt chuẩn A nếu có).',
        },
        parallelism: {
          name: 'Độ song song',
          shortName: 'Độ song song',
          zoneSummary: 'Hai mặt phẳng song song cách nhau t, khóa góc 0° với Chuẩn A',
          ruleTemplate:
            'Mọi điểm trên bề mặt đỉnh phải nằm giữa hai mặt phẳng song song cách nhau {t} mm và hoàn toàn song song (0°) với mặt chuẩn A.',
          inspectionTip:
            'Đặt mặt chuẩn A áp sát lên bàn máp đá granite và rà đồng hồ so gắn trên đế từ trượt khắp bề mặt đỉnh — độ đảo toàn phần (TIR) phải ≤ t.',
        },
        perpendicularity: {
          name: 'Độ vuông góc',
          shortName: 'Độ vuông góc',
          zoneSummary: 'Hai mặt phẳng đứng song song cách nhau t, khóa góc 90° với Chuẩn A',
          ruleTemplate:
            'Mọi điểm trên thành đứng phải nằm giữa hai mặt phẳng song song cách nhau {t} mm và vuông góc tuyệt đối (90°) với mặt chuẩn A.',
          inspectionTip:
            'Đặt mặt chuẩn A lên bàn máp granite rồi dùng ke vuông chuẩn (hoặc trục chuẩn) kết hợp đồng hồ so rà dọc theo chiều cao thành đứng, hoặc đo trên máy CMM.',
        },
        angularity: {
          name: 'Độ nghiêng (Góc lý thuyết 45°)',
          shortName: 'Độ nghiêng',
          zoneSummary: 'Hai mặt phẳng song song cách nhau t, khóa góc cơ sở 45° với Chuẩn A',
          ruleTemplate:
            'Mọi điểm trên mặt nghiêng phải nằm giữa hai mặt phẳng song song cách nhau {t} mm và nghiêng đúng góc cơ sở 45° so với mặt chuẩn A.',
          inspectionTip:
            'Dùng thước sin (Sine bar) kết hợp bộ căn mẫu (tra trực tiếp ở tab Tổ hợp Căn mẫu!) kê nghiêng mặt chuẩn A đúng 45° để mặt nghiêng nằm ngang, sau đó rà bằng đồng hồ so.',
        },
        position: {
          name: 'Độ vị trí (Vị trí đúng)',
          shortName: 'Độ vị trí',
          zoneSummary: 'Miền trụ Øt đặt tại tâm lý thuyết [X, Y], vuông góc chuẩn A',
          ruleTemplate:
            'Đường tâm thực tế của lỗ/chốt phải nằm trọn trong miền trụ đường kính ∅{t} mm có tâm tại vị trí lý thuyết [X, Y] so với hệ chuẩn A, B, C (sai lệch đường kính = 2 × độ lệch tâm).',
          inspectionTip:
            'Đo trên máy CMM theo hệ chuẩn A|B|C để tính 2√(ΔX² + ΔY²), hoặc kiểm tra nhanh tại xưởng bằng dưỡng kiểm chức năng (Functional Go-gauge).',
        },
        concentricity: {
          name: 'Độ đồng tâm / đồng trục',
          shortName: 'Độ đồng tâm',
          zoneSummary: 'Miền trụ Øt đồng trục tuyệt đối với Đường tâm chuẩn A',
          ruleTemplate:
            'Tất cả các điểm trung tâm suy dẫn của bậc trục phải nằm trọn trong miền trụ đường kính ∅{t} mm đồng trục tuyệt đối với Đường tâm chuẩn A.',
          inspectionTip:
            'Đo trên máy CMM bằng cách rà các cặp điểm đối xứng qua tâm để dựng tập điểm trung tâm (hoặc khối V + cặp đồng hồ so đối xứng). Lưu ý: ASME Y14.5-2018 khuyến nghị dùng Độ vị trí hoặc Độ đảo cho trục quay.',
        },
        symmetry: {
          name: 'Độ đối xứng',
          shortName: 'Độ đối xứng',
          zoneSummary: 'Hai mặt phẳng song song cách nhau t (±t/2), đối xứng qua Mặt phẳng chuẩn A',
          ruleTemplate:
            'Mọi điểm trung tâm suy dẫn của rãnh then phải nằm giữa hai mặt phẳng song song cách nhau {t} mm (±{halfT} mm), đối xứng chặt qua Mặt phẳng tâm chuẩn A.',
          inspectionTip:
            'Đo trên máy CMM bằng cách đối chiếu hai thành rãnh với mặt phẳng tâm chuẩn A ngoài, hoặc lật chi tiết trên bàn máp granite kết hợp thước đo cao và đồng hồ so.',
        },
        circularRunout: {
          name: 'Độ đảo hướng tâm đơn',
          shortName: 'Độ đảo đơn',
          zoneSummary: 'Hai đường tròn đồng tâm cách nhau t theo bán kính, đặt tại Trục chuẩn A',
          ruleTemplate:
            'Tại từng mặt cắt tròn độc lập, biên độ dao động kim đồng hồ so (FIM / TIR) trong một vòng quay 360° quanh Trục chuẩn A không được vượt quá {t} mm (kiểm soát đồng thời độ tròn và độ đồng trục).',
          inspectionTip:
            'Gá Trục chuẩn A lên khối V chuẩn hoặc chống hai mũi tâm, đặt đầu đo đồng hồ so cố định tại mặt cắt kiểm tra, quay trục 360° và đảm bảo TIR ≤ t.',
        },
        totalRunout: {
          name: 'Độ đảo toàn phần',
          shortName: 'Độ đảo toàn phần',
          zoneSummary: 'Hai mặt trụ đồng trục cách nhau t theo bán kính, đồng trục Trục chuẩn A',
          ruleTemplate:
            'Trên toàn bộ bề mặt trụ cùng lúc, biên độ dao động kim đồng hồ so (FIM / TIR) khi quay trục 360° đồng thời tịnh tiến đầu đo dọc suốt chiều dài không được vượt quá {t} mm (kiểm soát độ trụ, độ đồng trục và độ côn).',
          inspectionTip:
            'Gá Trục chuẩn A trên hai mũi tâm chính xác hoặc trục chính quay, vừa quay chi tiết 360° liên tục vừa trượt đồng hồ so dọc hết chiều dài mặt trụ và đảm bảo tổng TIR ≤ t.',
        },
      },
    },
    keysSplines: {
      title: 'Dung sai Lắp ghép Then bằng & Then hoa',
      subtitle: 'Tra cứu kích thước tiêu chuẩn, miền dung sai, sai lệch µm & ký hiệu bản vẽ (TCVN 4216 / TCVN 2324-78)',
      standardRef: 'TCVN 4216–4218 · TCVN 2324-78 · GOST 1139',
      subModeKey: 'Then bằng (Parallel Key)',
      subModeSpline: 'Then hoa răng chữ nhật (Spline)',
      unitLabel: 'Đơn vị',
      copyCallout: 'Sao chép ký hiệu',
      copied: 'Đã chép',
      preferredTag: 'Ưu tiên',
      key: {
        shaftDiameterLabel: 'Đường kính trục d (mm)',
        shaftDiameterHint: '6 – 500 mm',
        shaftDiameterError: 'Vui lòng nhập đường kính trục từ 6 đến 500 mm (Bảng 4.1).',
        fitModeLabel: 'Kiểu lắp ghép then (Bảng 4.4)',
        fitModes: {
          free: {
            label: 'Lắp lỏng (Xê dịch tự do)',
            short: 'H9 / D10',
            desc: 'Bạc di trượt dọc trục (bánh răng di trượt hộp số). Trục H9/h9, Bạc D10/h9.',
          },
          normal: {
            label: 'Lắp trung bình (Bình thường)',
            short: 'N9 / JS9',
            desc: 'Thông dụng nhất trong sản xuất hàng loạt. Trục N9/h9, Bạc JS9/h9.',
          },
          tight: {
            label: 'Lắp chặt (Độ dôi lớn)',
            short: 'P9 / P9',
            desc: 'Tải trọng va đập, đổi chiều hoặc sản xuất đơn chiếc. Trục P9/h9, Bạc P9/h9.',
          },
        },
        diameterStepLabel: 'Khoảng đường kính',
        crossSectionLabel: 'Tiết diện then b × h',
        lengthRangeLabel: 'Chiều dài l',
        chamferLabel: 'Mặt vát then s×45°',
        filletLabel: 'Góc lượn rãnh r',
        keyHeightLabel: 'Dung sai chiều cao h',
        shaftKeyFitTitle: 'Lắp ghép Rãnh trục – Then (theo b)',
        hubKeyFitTitle: 'Lắp ghép Rãnh bạc – Then (theo b)',
        keyWidthZone: 'Then (b)',
        shaftGrooveZone: 'Rãnh trên trục',
        hubGrooveZone: 'Rãnh trên bạc',
        depthLimitsTitle: 'Sai lệch chiều sâu rãnh then (Bảng 4.5)',
        shaftDepthLabel: 'Chiều sâu rãnh trục t₁',
        hubDepthLabel: 'Chiều sâu rãnh bạc t₂',
        drawingDimLabel: 'KT ghi bản vẽ',
        cadCalloutTitle: 'Ký hiệu ghi trên bản vẽ CAD',
        keyPartLabel: 'Chi tiết Then bằng',
        shaftPartLabel: 'Rãnh then trên trục',
        hubPartLabel: 'Rãnh then trên bạc',
        svgTitle: 'Mặt cắt ngang Mối ghép Then bằng',
        svgSubtitle: 'Hình học Trục – Then – Bạc làm nổi bật hai mặt bên lắp ghép chiều rộng b',
        svgShaftLabel: 'Trục (d)',
        svgHubLabel: 'Bạc (Moay-ơ)',
        svgKeyLabel: 'Then (b × h)',
        svgActiveFitLegend: 'Mặt bên lắp ghép theo b',
        workshopTitle: 'Ghi chú Kỹ thuật & Công nghệ Xưởng',
        workshopNotes: {
          free: {
            summary: 'Chọn lắp lỏng (Trục H9/h9, Bạc D10/h9) khi bạc cần trượt dọc trục nhẹ nhàng hoặc khi chiều dài then lớn cần độ hở bù sai số vị trí rãnh.',
            tip: 'Gia công nhẵn mặt bên rãnh then (Ra ≤ 2,5 µm) và vát mép đầu then đầy đủ để tránh kẹt xước khi bạc di trượt.',
          },
          normal: {
            summary: 'Kiểu lắp bình thường (Trục N9/h9, Bạc JS9/h9) là lựa chọn tiêu chuẩn cho sản xuất hàng loạt (bánh răng, bánh đai, khớp nối tải ổn định).',
            tip: 'Then lắp cố định vừa khít trong rãnh trục (N9/h9) giúp không bị lỏng rơi, trong khi rãnh bạc (JS9/h9) dễ tháo lắp bảo dưỡng.',
          },
          tight: {
            summary: 'Kiểu lắp chắc (Trục P9/h9, Bạc P9/h9) chống va đập làm dập cạnh then khi tải trọng đổi chiều liên tục hoặc chịu va đập mạnh.',
            tip: 'Cần ép nhẹ hoặc đóng bằng búa đồng khi lắp. Kiểm soát chặt độ đối xứng rãnh then vì độ dôi lớn rất nhạy với sai lệch vị trí.',
          },
        },
        guideKeyNote: 'Ghi chú (Then dẫn hướng): Khi bạc di trượt trên then cố định dài, giáo trình khuyến nghị ghép rãnh trục N9/h9 kết hợp rãnh bạc D10/h9.',
      },
      spline: {
        seriesLabel: 'Loạt then hoa (Bảng 4.6)',
        seriesNames: {
          light: 'Loạt nhẹ (Light)',
          medium: 'Loạt trung bình (Medium)',
          heavy: 'Loạt nặng (Heavy)',
        },
        sizeLabel: 'Kích thước tiêu chuẩn (z × d × D)',
        centeringLabel: 'Phương pháp định tâm (Hình 4-5)',
        centeringNames: {
          D: { label: 'Đường kính ngoài D', short: 'Định tâm theo D' },
          d: { label: 'Đường kính trong d', short: 'Định tâm theo d' },
          b: { label: 'Mặt bên răng b', short: 'Định tâm theo b' },
        },
        assemblyLabel: 'Điều kiện làm việc',
        assemblyNames: {
          sliding: 'Di động (Trượt dọc trục)',
          fixed: 'Cố định / Trung gian',
        },
        diameterFitOverride: 'Kiểu lắp đường kính định tâm (Bảng 4.9 / 4.11)',
        widthFitOverride: 'Kiểu lắp chiều rộng b (Bảng 4.10 / 4.12 / 4.13)',
        geometrySummary: 'Thông số hình học danh nghĩa (Bảng 4.6)',
        teethCount: 'Số răng z',
        minorDia: 'ĐK trong d',
        majorDia: 'ĐK ngoài D',
        toothWidth: 'Bề rộng b',
        rootRelief: 'ĐK chân d₁ (min)',
        chamferFillet: 'Vát f / Góc lượn r',
        roleCentering: 'Yếu tố định tâm',
        roleDriving: 'Yếu tố truyền lực',
        roleNonCentering: 'Không định tâm (Bảng 4.14)',
        hubTolLabel: 'Lỗ bạc then hoa',
        shaftTolLabel: 'Trục then hoa',
        freeReliefNote: 'Không lắp ghép: d trục ≥ d₁',
        cadDesignationTitle: 'Ký hiệu lắp ghép then hoa trên bản vẽ (TCVN 2324-78)',
        assemblyCalloutLabel: 'Ký hiệu mối ghép',
        hubCalloutLabel: 'Chi tiết Lỗ (Bạc)',
        shaftCalloutLabel: 'Chi tiết Trục',
        svgTitle: 'Mặt cắt ngang Mối ghép Then hoa',
        svgSubtitle: 'Vẽ chính xác z răng theo Bảng 4.6 và làm nổi bật bề mặt định tâm đang chọn',
        svgCenteringLegend: 'Bề mặt định tâm đang kích hoạt',
        svgHubLabel: 'Bạc (Lỗ)',
        svgShaftLabel: 'Trục',
        workshopTitle: 'Hướng dẫn chọn Định tâm & Nhiệt luyện',
        centeringNotes: {
          D: {
            heading: 'Định tâm theo Đường kính ngoài D (Kinh tế nhất khi cần độ đồng tâm cao)',
            whenToUse: 'Dùng khi cần độ đồng tâm cao nhưng chi tiết bạc KHÔNG yêu cầu độ cứng quá cao (≤ 35 HRC): lỗ bạc gia công bằng chuốt, đường kính ngoài trục D dễ mài tròn ngoài chính xác.',
            heatTreatment: 'Lưu ý nhiệt luyện: Nếu tôi cứng bạc sau khi chuốt sẽ gây biến dạng bề mặt D, mà mài tròn trong bề mặt D ngắt quãng rất khó thực hiện.',
          },
          d: {
            heading: 'Định tâm theo Đường kính trong d (Tối ưu cho bạc tôi cứng chính xác cao)',
            whenToUse: 'Dùng khi vừa yêu cầu độ đồng tâm cao vừa cần độ cứng bề mặt bạc cao (> 40–50 HRC, ví dụ bánh răng hộp tốc độ nhiệt luyện).',
            heatTreatment: 'Ưu thế nhiệt luyện: Sau khi thấm cacbon và tôi cứng, lỗ trong d của bạc được mài tròn trong chính xác, còn chân răng trục d được mài định hình (giá thành cao hơn nhưng chính xác nhất).',
          },
          b: {
            heading: 'Định tâm theo Mặt bên răng b (Đơn giản, phân bố đều mô-men xoắn)',
            whenToUse: 'Chế tạo đơn giản nhưng độ chính xác đồng tâm thấp hơn nên ít dùng cho trục quay nhanh; phù hợp khi cần truyền mô-men lớn hoặc đảo chiều tải trọng liên tục.',
            heatTreatment: 'Cả hai đường kính D (H12/a11) và d (H11 / ≥ d₁) đều là yếu tố không định tâm có khe hở hướng kính lớn để toàn bộ tiếp xúc tập trung ở mặt bên b.',
          },
        },
      },
    },
    gears: {
      title: 'Dung sai Truyền động Bánh răng Trụ (TCVN 1067-84)',
      subtitle: 'Tra cứu trọn bộ 4 mức dung sai (Động học, Làm việc êm, Tiếp xúc & Khe hở cạnh răng) theo Bảng 7.7 – 7.24',
      standardRef: 'TCVN 1067-84 · GOST 1643-81',
      unitLabel: 'Đơn vị',
      moduleLabel: 'Mô-đun m (mm)',
      teethLabel: 'Số răng z',
      pitchDiaLabel: 'ĐK vòng chia d',
      overrideDiaLabel: 'Nhập d riêng',
      faceWidthLabel: 'Bề rộng vành b (mm)',
      centerDistLabel: 'Khoảng cách trục a_w (mm)',
      gradeModeLabel: 'Cấp chính xác (6–9)',
      uniformMode: 'Đồng nhất (VD: 7)',
      mixedMode: 'Phối hợp (K-S-C)',
      uniformGradeLabel: 'Cấp chính xác chung',
      kinematicGradeShort: 'Động học (K)',
      smoothnessGradeShort: 'Làm việc êm (S)',
      contactGradeShort: 'Tiếp xúc (C)',
      backlashClassLabel: 'Dạng đối tiếp (A–H)',
      backlashTolLabel: 'Loại dung sai khe hở',
      matchingDefault: 'Tương ứng',
      gradeRuleHint: 'Quy tắc TCVN 1067-84: K−2 ≤ S ≤ K+1 và S−1 ≤ C ≤ S+1',
      gradeRuleViolation: 'Tổ hợp cấp chính xác vượt giới hạn TCVN 1067-84 (K−2 ≤ S ≤ K+1, S−1 ≤ C ≤ S+1).',
      backlashUnsupportedWarn: 'Dạng đối tiếp đang chọn (H/E/D) chỉ quy định cho các cấp làm việc êm cao hơn trong Bảng 7.17–7.23.',
      cadCalloutTitle: 'Ký hiệu cấp chính xác trên bản vẽ (TCVN 1067-84)',
      compactCallout: 'Ký hiệu chuẩn bản vẽ',
      fullCallout: 'Ký hiệu đầy đủ 3 mức',
      copyCallout: 'Sao chép ký hiệu',
      copied: 'Đã chép',
      notSpecified: 'K/QĐ',
      norm1Title: '1. Mức chính xác Động học',
      norm1Subtitle: 'Bảng 7.7 & 7.8 — Sai số truyền chuyển động sau 1 vòng quay',
      norm2Title: '2. Mức Làm việc êm',
      norm2Subtitle: 'Bảng 7.9 — Va đập chu kỳ cao, rung động và tiếng ồn',
      norm3Title: '3. Mức Tiếp xúc mặt răng',
      norm3Subtitle: 'Bảng 7.12 & 7.13 — Phân bố tải trọng dọc chiều dài răng',
      norm4Title: '4. Mức Khe hở cạnh răng & KC trục',
      norm4Subtitle: 'Bảng 7.16 – 7.24 — Khe hở bôi trơn, giãn nở & chiều dày răng',
      metrics: {
        fr: 'Độ đảo hướng tâm vành răng (Fr)',
        fp: 'Sai số tích lũy bước vòng (Fp)',
        fiSingleKin: "Sai số động học bánh răng (Fi' = Fp+ff)",
        fiDoubleKin: 'Dao động KC trục đo 1 vòng (Fi")',
        fvw: 'Dao động pháp tuyến chung (Fvw)',
        fc: 'Sai số lăn răng (Fc)',
        fpt: 'Sai lệch bước vòng (±fpt)',
        fpb: 'Sai lệch bước ăn khớp (±fpb)',
        ff: 'Sai số prôfin răng (ff)',
        fiSingleSmooth: "Sai số động học cục bộ (fi')",
        fiDoubleSmooth: 'Dao động KC trục đo 1 răng (fi")',
        fBeta: 'Sai số hướng răng (Fβ)',
        fx: 'Độ không song song trục (fx)',
        fy: 'Độ xiên trục (fy)',
        fpxn: 'Sai số bước dọc pháp tuyến (±Fpxn)',
        fk: 'Sai số tổng đường tiếp xúc (Fk)',
        jnMin: 'Khe hở cạnh răng nhỏ nhất (jn min)',
        fa: 'Sai lệch khoảng cách trục (±fa)',
        eHs: 'Dịch chuyển phụ prôfin gốc (-EHs)',
        tH: 'Dung sai dịch chuyển prôfin (TH)',
        eCs: 'Sai lệch nhỏ nhất chiều dày răng (-Ecs)',
        tC: 'Dung sai chiều dày răng (Tc)',
        eWe: 'SL nhỏ nhất pháp tuyến chung (-EWe)',
        eWme: 'SL nhỏ nhất PTC trung bình (-EWme)',
        tWm: 'Dung sai PTC trung bình (Twm)',
        tW: 'Dung sai khoảng PTC (Tw)',
      },
      contactPatchTitle: 'Vết tiếp xúc tổng nhỏ nhất (Bảng 7.13)',
      contactPatchLength: 'Theo chiều dài răng',
      contactPatchHeight: 'Theo chiều cao răng',
      svgTitle: 'Sơ đồ Đo kiểm & Dung sai Bánh răng Trụ',
      svgSubtitle: 'Hiển thị trực tiếp Fr, ±fpt, ff, jn min, Fβ và vùng vết tiếp xúc mặt răng',
      svgPitchCircle: 'Vòng chia Ød',
      svgBacklash: 'Khe hở jn min',
      svgToothFlank: 'Mặt răng (b)',
      svgContactArea: 'Vết tiếp xúc',
      backlashClassDesc: {
        H: 'Khe hở nhỏ nhất bằng 0 (jn min = 0) — Cơ cấu phân độ, đảo chiều chính xác',
        E: 'Khe hở rất nhỏ — Truyền động chính xác cao trên máy công cụ',
        D: 'Khe hở nhỏ — Hộp số chính xác, cơ cấu servo',
        C: 'Khe hở trung bình nhỏ — Hộp số ô-tô, truyền động công nghiệp chính xác',
        B: 'Khe hở bình thường — Thông dụng nhất cho hộp giảm tốc công nghiệp',
        A: 'Khe hở lớn — Nhiệt độ làm việc cao, máy hạng nặng & máy nông nghiệp',
      },
      applicationTitle: 'Phạm vi sử dụng & Công nghệ gia công (Bảng 7.14)',
      speedLimitLabel: 'Tốc độ vòng tối đa',
      roughnessLabel: 'Nhám mặt răng',
      efficiencyLabel: 'Hiệu suất tối thiểu',
      gradeBadgePrefix: 'Cấp',
      processLabel: 'Gia công:',
      gradeApps: {
        6: {
          title: 'Cấp 6 — Bánh răng tốc độ cao, chính xác cao',
          applications: 'Bánh răng tốc độ cao, ổn định, không ồn; chế tạo máy bay, ô-tô, hộp tốc độ chính xác và cơ cấu tinh.',
          machining: 'Cắt lăn trên máy chính xác cao, sau đó mài thận trọng hoặc cà răng tinh.',
        },
        7: {
          title: 'Cấp 7 — Hộp giảm tốc chính xác & công nghiệp phổ biến',
          applications: 'Tốc độ hơi cao, công suất vừa phải; xích chạy dao máy công cụ, hộp giảm tốc ô-tô và hộp giảm tốc tiêu chuẩn.',
          machining: 'Cắt lăn trên máy chính xác; bánh răng nhiệt luyện (tôi) bắt buộc gia công lần cuối (mài, cà, nghiền).',
        },
        8: {
          title: 'Cấp 8 — Chế tạo máy nói chung',
          applications: 'Hộp giảm tốc thông dụng, máy công cụ không yêu cầu phân độ, cơ cấu nâng chuyển, máy nông nghiệp, ô-tô tải.',
          machining: 'Cắt lăn (bao hình) hoặc phay định hình chuẩn; thường không cần mài mặt răng.',
        },
        9: {
          title: 'Cấp 9 — Tốc độ thấp / Gia công thô',
          applications: 'Công việc thô tốc độ thấp, tời mỏ, máy nông nghiệp tải nặng và truyền động phụ không tải.',
          machining: 'Gia công bằng phương pháp cắt răng bất kỳ; không yêu cầu gia công tinh đặc biệt.',
        },
      },
      inspectionTitle: 'Hướng dẫn Đo kiểm Xưởng & Pháp tuyến chung (W)',
      spanCalcTitle: 'Tham chiếu Khoảng Pháp tuyến chung (Răng thẳng α = 20°, x = 0)',
      spanTeethLabel: 'Số răng đo kẹp (k)',
      spanNominalLabel: 'Pháp tuyến danh nghĩa (W)',
      spanLimitsLabel: 'Miền kích thước đo (W − EWe − Tw .. W − EWe)',
      inspectionTips: [
        'Dùng panme đĩa đo khoảng pháp tuyến chung W qua k răng tại 3–4 vị trí quanh vành: giá trị trung bình kiểm tra -EWme ± Twm, còn hiệu (Wmax − Wmin) kiểm tra trực tiếp Fvw!',
        'Dùng máy kiểm tra ăn khớp hai phía với bánh răng mẫu để đo nhanh đồng thời Fi" (sau 1 vòng quay) và fi" (sau 1 răng) trong sản xuất hàng loạt.',
        'Bôi bột màu xanh lên mặt răng bánh nhỏ rồi quay ăn khớp dưới tải nhẹ để đối chiếu vết tiếp xúc thực tế với tỷ lệ tối thiểu (% chiều dài × % chiều cao) theo Bảng 7.13.',
      ],
    },
    footer: {
      reference: 'Tuân thủ chuẩn ISO 286-1/2, TCVN 2244-99, ISO 2768-1, TCVN 4216, TCVN 2324-78 & TCVN 1067-84.',
      precisionNote: 'Mọi sai lệch được tính bằng µm và làm tròn chính xác theo bảng tiêu chuẩn.',
    },
    guide: {
      title: 'Hướng dẫn sử dụng nhanh',
      subtitle: 'Tổng quan 6 mô-đun kỹ thuật cơ khí & đo lường chính xác trong ứng dụng',
      dontShowAgain: 'Không tự hiện lại khi mở ứng dụng',
      startUsingBtn: 'Bắt đầu sử dụng',
      prevBtn: 'Trước',
      nextBtn: 'Tiếp theo',
      openTabBtn: 'Mở tab này',
      closeAria: 'Đóng hướng dẫn sử dụng',
      sectionTabs: [
        '1. Đọc ký hiệu',
        '2. Lắp ghép ISO 286',
        '3. ISO 2768-1',
        '4. Căn mẫu M88',
        '5. GD&T 3D (14)',
        '6. Then & Then hoa',
        '7. Bánh răng',
      ],
      s1: {
        heading: 'Bắt đầu nhanh & Cách đọc ký hiệu lắp ghép',
        intro:
          'Mọi lắp ghép ISO 286 đều kết hợp một chi tiết bao (Lỗ — CHỮ HOA) với một chi tiết bị bao (Trục — chữ thường) quanh cùng một Kích thước danh nghĩa.',
        anatomyTitle: 'Phân tích ký hiệu mẫu',
        nominalTitle: 'Kích thước danh nghĩa (D)',
        nominalDesc: 'Đường kính cơ bản tính bằng mm (1 – 3150 mm) dùng để tra khoảng kích thước ISO.',
        holeTitle: 'Miền dung sai Lỗ',
        holeDesc: 'CHỮ HOA = Lỗ. "H" quy định vị trí miền (EI = 0); "7" là cấp chính xác IT7.',
        shaftTitle: 'Miền dung sai Trục',
        shaftDesc: 'chữ thường = Trục. "g" quy định vị trí (dưới 0); "6" là cấp chính xác IT6.',
        glossaryTitle: 'Bảng ký hiệu đo lường cốt lõi',
        glossary: [
          { code: 'ES / EI', title: 'Sai lệch trên / dưới Lỗ', desc: 'Giới hạn lớn nhất (Dmax) & nhỏ nhất (Dmin) của lỗ.' },
          { code: 'es / ei', title: 'Sai lệch trên / dưới Trục', desc: 'Giới hạn lớn nhất (dmax) & nhỏ nhất (dmin) của trục.' },
          { code: 'Smax / Smin', title: 'Độ hở giới hạn', desc: 'Khe hở dương khi Lỗ lớn hơn Trục (Lắp lỏng).' },
          { code: 'Nmax / Nmin', title: 'Độ dôi giới hạn', desc: 'Mức ép chặt khi Trục lớn hơn Lỗ (Lắp chặt).' },
          { code: 'H và h', title: 'Hệ thống Lỗ vs Hệ thống Trục', desc: 'Hệ thống Lỗ (H) cố định lỗ ở 0 (phổ biến nhất); Hệ thống Trục (h) cố định trục ở 0.' },
        ],
      },
      s2: {
        heading: 'Tab 1 — Lắp ghép ISO 286, Xác suất & Công cụ Xưởng',
        intro:
          'Ngoài bảng tra sai lệch và sao chép ký hiệu CAD một chạm, Tab 1 tích hợp 4 công cụ thực chiến cho cả người mới và kỹ sư KCS:',
        cards: [
          {
            key: 'wizard',
            title: 'Trợ lý chọn kiểu lắp (Fit Wizard)',
            desc: 'Chưa thuộc chữ cái ISO? Nhấn "Trợ lý chọn kiểu lắp", trả lời 2 câu hỏi trực quan (chuyển động & tần suất tháo lắp) rồi áp dụng kiểu lắp đề xuất chỉ bằng 1 cú nhấp.',
          },
          {
            key: 'prob',
            title: 'Xác suất Lắp trung gian 6σ',
            desc: 'Tự động hiển thị với lắp trung gian (H7/k6, H7/m6, H7/n6). Đọc biểu đồ hình chuông để biết ngay % Lắp lỏng và % Lắp dôi trong sản xuất hàng loạt.',
          },
          {
            key: 'checker',
            title: 'Kiểm tra Đạt / Không đạt (Go / No-Go)',
            desc: 'Nhập số đo thực tế từ thước kẹp/panme (Dmeas, dmeas theo mm) để nhận ngay kết quả ĐẠT / NHỎ HƠN / LỚN HƠN GIỚI HẠN cùng dấu kiểm tra trực tiếp trên sơ đồ SVG.',
          },
          {
            key: 'machining',
            title: 'Lắp ráp & Khả năng gia công',
            desc: 'Gợi ý cách lắp (Tay, Búa mềm, Máy ép, Co nhiệt) và quy trình gia công ứng với cấp IT chặt nhất (ví dụ: IT5–IT6 cần mài tinh, không đạt được bằng khoan thường hay in 3D).',
          },
        ],
      },
      s3: {
        heading: 'Tab 2 — Dung sai chung ISO 2768-1',
        intro:
          'Thay vì ghi dung sai cho từng kích thước không quan trọng trên bản vẽ CAD, chỉ cần ghi một cấp dung sai chung trên khung tên (ví dụ: ISO 2768-m) cho kích thước dài, vát mép và góc:',
        mostCommonTag: 'Phổ biến nhất',
        classes: [
          { code: 'f', name: 'Tinh (Fine)', desc: 'Gia công CNC chính xác cao, đồ gá và vỏ dụng cụ đo.' },
          { code: 'm', name: 'Trung bình (Medium)', desc: 'Tiêu chuẩn mặc định phổ biến nhất cho tiện, phay cơ khí.' },
          { code: 'c', name: 'Thô (Coarse)', desc: 'Gia công kim loại tấm, khung kết cấu hàn và gia công thô.' },
          { code: 'v', name: 'Rất thô (Very Coarse)', desc: 'Phôi đúc cát, phôi rèn nặng và cắt thép kết cấu.' },
        ],
        tip: 'Nhập bất kỳ kích thước nào (mm) và chọn Kích thước dài, Bán kính/Vát mép hoặc Góc (theo cạnh ngắn hơn) để tra ngay sai lệch ± cho phép.',
      },
      s4: {
        heading: 'Tab 3 — Tổ hợp Căn mẫu (M88/1 & M88/2)',
        intro:
          'Tự động chọn tổ hợp ít căn nhất cho bộ 88 căn mẫu chuẩn (ISO 3650) bằng toán nguyên 0.0001 mm chính xác tuyệt đối kèm sơ đồ ghép khối thép trực quan.',
        m1Title: 'Bộ căn M88/1 (88 căn)',
        m1Desc: 'Nhóm thập phân bắt đầu từ 1.001–1.009 mm & 1.01–1.49 mm — ghép tốt các kích thước nhỏ từ ~1–3 mm.',
        m2Title: 'Bộ căn M88/2 (88 căn)',
        m2Desc: 'Nhóm thập phân bắt đầu từ 2.001–2.009 mm & 2.01–2.49 mm — căn dày, cứng vững và ít mòn hơn.',
        quickFillTitle: 'Điền nhanh một chạm từ Tab 1',
        quickFillDesc:
          'Nhấn các nút Dmax, Dmin, dmax, dmin đồng bộ từ kiểu lắp ISO 286 hiện tại để lập ngay tổ hợp căn mẫu kiểm tra Go/No-Go (mọi bội số của 0.0005 mm).',
        metrologyTip:
          'Mẹo đo lường: khử từng chữ số thập phân từ phải sang trái (0.0005 → 0.001 → 0.01 → 0.5 → 10) để giữ tổng số căn ≤ 5 căn mà không bao giờ dùng trùng căn.',
      },
      s5: {
        heading: 'Tab 4 — Mô phỏng GD&T 3D (Trọn bộ 14 ký hiệu)',
        intro:
          'Trực quan hóa toàn bộ 14 dung sai hình học ISO 1101 / TCVN 5906 bằng Three.js 3D với miền dung sai xanh lam, mặt/trục chuẩn vàng kim và tô đỏ vùng lỗi trực tiếp:',
        groups: [
          { name: 'Hình dạng (4)', symbols: '⏥  ⎯  ○  ⌭', datum: 'Không chuẩn', desc: 'Độ phẳng, Độ thẳng, Độ tròn, Độ trụ.' },
          { name: 'Biên dạng (2)', symbols: '⌒  ⌓', datum: 'Tự do / Chuẩn A', desc: 'Biên dạng đường & mặt có công tắc Chuẩn A.' },
          { name: 'Hướng (3)', symbols: '∥  ⊥  ∠', datum: 'Bắt buộc Chuẩn A', desc: 'Độ song song (0°), Vuông góc (90°), Nghiêng (45°).' },
          { name: 'Vị trí (3)', symbols: '⌖  ◎  ⌯', datum: 'Chuẩn A|B|C / A', desc: 'Độ vị trí (∅t), Đồng tâm (∅t), Đối xứng.' },
          { name: 'Độ đảo (2)', symbols: '↗  ⌰', datum: 'Trục chuẩn A', desc: 'Trục quay 360° + đồng hồ so 3D trực tiếp (FIM / TIR).' },
        ],
        controlsTitle: 'Thao tác 3D & Kiểm tra Đạt / Không đạt',
        controlsList: [
          'Kéo trên khung 3D để xoay góc nhìn; cuộn/chụm để thu phóng; nhấn Đặt lại góc nhìn hoặc Tự xoay bất kỳ lúc nào.',
          'Kéo thanh Sai lệch thực tế (e) vượt quá Miền dung sai (t) — vùng bề mặt nhô khỏi miền xanh lam sẽ lập tức chuyển màu đỏ tươi (KHÔNG ĐẠT).',
          'Ở nhóm Độ đảo, dùng nút Quay / Dừng 360° và quan sát kim Đồng hồ so (FIM / TIR) dao động trực tiếp theo biên dạng trục.',
        ],
        exaggerationNote:
          'Lưu ý: Biến dạng bề mặt 3D được phóng đại tỷ lệ để người xem dễ quan sát các sai lệch cỡ micromet.',
      },
      s6: {
        heading: 'Tab 5 — Dung sai Then bằng & Then hoa răng chữ nhật',
        intro:
          'Tra cứu trực tiếp các bảng tiêu chuẩn TCVN 4216–4218 & TCVN 2324-78 kèm tính toán sai lệch µm theo ISO 286 và sơ đồ mặt cắt SVG trực quan:',
        keyTitle: 'Mối ghép Then bằng (Bảng 4.1, 4.4, 4.5)',
        keyDesc:
          'Nhập đường kính trục d (6 – 500 mm) và chọn kiểu lắp Lỏng (H9/D10), Trung bình (N9/JS9) hoặc Chặt (P9/P9) để tra ngay b×h, chiều sâu rãnh t₁/t₂ (+0,1/+0,2/+0,3 mm), kích thước ghi bản vẽ (d−t₁, d+t₂) và độ hở/độ dôi với trục & bạc.',
        splineTitle: 'Mối ghép Then hoa răng chữ nhật (Bảng 4.6 – 4.14)',
        splineDesc:
          'Chọn loạt (Nhẹ / Trung bình / Nặng), kích thước chuẩn (z × d × D), phương pháp định tâm (theo D, theo d hoặc mặt bên b) và kiểu lắp (Di động / Cố định) để tính đủ sai lệch D, d, b và sao chép ký hiệu chuẩn bản vẽ.',
        centeringTip:
          'Kinh nghiệm thiết kế: chọn định tâm theo D để kinh tế với bạc chưa tôi cứng (chuốt lỗ); chuyển sang định tâm theo d khi bạc cần tôi cứng (> 40 HRC) và mài tròn trong sau nhiệt luyện.',
      },
      s7: {
        heading: 'Tab 6 — Dung sai Bánh răng Trụ (TCVN 1067-84 / GOST 1643-81)',
        intro:
          'Nhập mô-đun m, số răng z (tự tính d = m·z), bề rộng b và khoảng cách trục a_w để tra đầy đủ 4 mức dung sai bánh răng trực tiếp từ Bảng 7.7–7.24:',
        norms: [
          { title: '1. Mức Động học (Fr, Fp, Fi\', Fvw)', desc: 'Kiểm soát sai số góc quay tích lũy sau 1 vòng quay bánh răng (Bảng 7.7 & 7.8).' },
          { title: '2. Mức Làm việc êm (±fpt, ±fpb, ff, fi\')', desc: 'Kiểm soát va đập răng, rung động và độ ồn ở tốc độ cao (Bảng 7.9).' },
          { title: '3. Mức Tiếp xúc (Fβ, fx, fy & Vết tiếp xúc %)', desc: 'Kiểm soát sai số hướng răng và tỷ lệ % chiều dài × % chiều cao vết tiếp xúc (Bảng 7.12 & 7.13).' },
          { title: '4. Khe hở cạnh răng (A–H, jn min, ±fa, Ecs/EWme)', desc: 'Đảm bảo khe hở dầu bôi trơn, giãn nở nhiệt và miền đo panme pháp tuyến chung W (Bảng 7.16–7.24).' },
        ],
        ruleTip:
          'Khi chọn cấp phối hợp (VD: 8-7-7-C), tuân thủ quy tắc TCVN 1067-84: cấp làm việc êm S cao hơn tối đa 2 cấp hoặc thấp hơn tối đa 1 cấp so với động học K (K−2 ≤ S ≤ K+1), và cấp tiếp xúc C lệch tối đa ±1 cấp so với S.',
      },
    },
  },
};
