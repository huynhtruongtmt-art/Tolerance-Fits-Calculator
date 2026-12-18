import type { FitType, WorkshopNoteKey } from '../utils/iso286Engine';
import type { Iso2768Class } from '../utils/iso2768Engine';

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
  };
  theme: {
    dark: string;
    light: string;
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
    holeClass: string;
    shaftClass: string;
    letter: string;
    grade: string;
    units: string;
    preferredFits: string;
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
  footer: {
    reference: string;
    precisionNote: string;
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
    },
    theme: {
      dark: 'Dark',
      light: 'Light',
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
      holeClass: 'Hole Tolerance Zone',
      shaftClass: 'Shaft Tolerance Zone',
      letter: 'Class',
      grade: 'IT Grade',
      units: 'Display Unit',
      preferredFits: 'ISO Preferred Fits',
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
    footer: {
      reference: 'Compliant with ISO 286-1:2010, ISO 286-2:2010, TCVN 2244-99 & ISO 2768-1:1989.',
      precisionNote: 'All deviations computed in µm and formatted with exact ISO rounding.',
    },
  },
  vi: {
    appTitle: 'Máy tính Dung sai & Lắp ghép ISO 286',
    appSubtitle: 'Công cụ Kỹ thuật Cơ khí Chính xác (TCVN 2244-99)',
    standardBadge: 'ISO 286-1/286-2 · TCVN 2244-99',
    tabs: {
      iso286: 'Dung sai & Lắp ghép ISO 286',
      iso2768: 'Dung sai chung ISO 2768-1',
    },
    theme: {
      dark: 'Tối',
      light: 'Sáng',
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
      holeClass: 'Miền dung sai Lỗ',
      shaftClass: 'Miền dung sai Trục',
      letter: 'Sai lệch cơ bản',
      grade: 'Cấp chính xác',
      units: 'Đơn vị hiển thị',
      preferredFits: 'Lắp ghép ưu tiên ISO',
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
    footer: {
      reference: 'Tuân thủ chuẩn ISO 286-1:2010, ISO 286-2:2010, TCVN 2244-99 & ISO 2768-1:1989.',
      precisionNote: 'Mọi sai lệch được tính bằng µm và làm tròn chính xác theo bảng tiêu chuẩn ISO.',
    },
  },
};
