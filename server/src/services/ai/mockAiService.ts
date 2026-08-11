import { DiagnosisResult, FarmerObservations, ConfidenceLevel, SeverityLevel } from '../../types';

/**
 * Mock AI Service — used when DEMO_MODE=true or when AI API key is unavailable.
 *
 * Provides realistic sample diagnosis data to demonstrate the complete workflow
 * without requiring a live AI API connection.
 *
 * The UI clearly labels all mock data as "Demo Data".
 */

interface MockDiagnosisParams {
  crop: string;
  observations?: FarmerObservations;
}

export async function getMockDiagnosis(params: MockDiagnosisParams): Promise<DiagnosisResult> {
  // Simulate realistic AI processing delay
  await new Promise((resolve) => setTimeout(resolve, 1500));

  const { crop, observations } = params;
  const cropLower = crop.toLowerCase();

  // Return crop-specific mock diagnosis
  if (cropLower === 'tomato') {
    return getTomatoEarlyBlightMock(observations);
  } else if (cropLower === 'rice') {
    return getRiceBlastMock(observations);
  } else if (cropLower === 'potato') {
    return getPotatoLateBlight(observations);
  } else if (cropLower === 'cotton') {
    return getCottonWiltMock(observations);
  } else {
    return getGenericMock(crop, observations);
  }
}

function getConfidenceLevel(confidence: number): ConfidenceLevel {
  if (confidence >= 80) return 'high';
  if (confidence >= 60) return 'medium';
  if (confidence >= 40) return 'low';
  return 'insufficient';
}

function getTomatoEarlyBlightMock(observations?: FarmerObservations): DiagnosisResult {
  const confidence = 87;
  return {
    crop: 'Tomato',
    probable_issue: 'Early Blight',
    confidence,
    confidenceLevel: getConfidenceLevel(confidence),
    severity: 'moderate',
    symptoms: [
      'Dark brown to black spots with concentric rings (target-like pattern)',
      'Yellow (chlorotic) areas surrounding the spots',
      'Spots appear on older, lower leaves first',
      'Affected leaves may turn yellow and drop prematurely',
      'Stems may show dark sunken lesions',
    ],
    possible_causes: [
      'Fungal infection caused by Alternaria solani',
      'Warm and humid weather conditions (20–30°C)',
      'Overhead irrigation or splash from rain spreading spores',
      'Poor airflow around plants allowing moisture to persist',
      'Plant stress from nutrient deficiency or damage',
    ],
    recommended_actions: [
      'Remove and dispose of severely affected leaves immediately — do not compost them',
      'Improve airflow between plants by pruning lower leaves',
      'Switch from overhead to drip irrigation to keep foliage dry',
      'Apply a layer of mulch around plant bases to prevent soil splash',
      'Inspect remaining plants regularly for spread',
    ],
    prevention: [
      'Use certified disease-free seeds next season',
      'Practice crop rotation — avoid tomatoes in the same plot for 2–3 years',
      'Keep the field area clean and free of plant debris',
      'Avoid wetting leaves when watering',
      'Maintain balanced nutrition — avoid excess nitrogen',
    ],
    treatment_guidance:
      'Use a locally approved copper-based fungicide or mancozeb-based product. ' +
      'Follow the product label for dosage and application frequency. ' +
      'Apply only when weather conditions are suitable. ' +
      'Consult your local agricultural officer for product availability in your area. ' +
      'Do not mix pesticides unless specifically instructed by a qualified professional.',
    follow_up: [
      'Check new leaf growth daily for the next 48–72 hours',
      'Monitor for spreading of spots to upper leaves or stems',
      'Reassess in 5–7 days to evaluate treatment effectiveness',
      'Contact an agricultural officer if the disease spreads rapidly',
      'Document the number of affected plants for record-keeping',
    ],
    uncertainty:
      'Diagnosis is based on visual image analysis. ' +
      'Some fungal and bacterial diseases have similar appearances. ' +
      'For confirmation, consider consulting a local agricultural extension officer.',
    isDemo: true,
  };
}

function getRiceBlastMock(observations?: FarmerObservations): DiagnosisResult {
  const confidence = 79;
  return {
    crop: 'Rice',
    probable_issue: 'Rice Blast',
    confidence,
    confidenceLevel: getConfidenceLevel(confidence),
    severity: 'high',
    symptoms: [
      'Diamond or spindle-shaped lesions on leaves with grey/white centers',
      'Brown or reddish-brown borders around lesions',
      'Lesions may merge causing large blighted areas',
      'Neck rot — dark brown discoloration at panicle base causing grain to be empty',
      'Infected nodes may break causing lodging',
    ],
    possible_causes: [
      'Fungal infection caused by Magnaporthe oryzae',
      'High humidity and leaf wetness periods exceeding 10 hours',
      'Cool nights followed by warm, humid days',
      'Excessive nitrogen fertilization',
      'Dense plant spacing reducing airflow',
    ],
    recommended_actions: [
      'Apply approved fungicide immediately if disease is in early stages',
      'Drain and dry the field intermittently to reduce humidity',
      'Avoid applying nitrogen fertilizer until disease is controlled',
      'Remove and burn severely affected plant material',
      'Inform neighbors as blast spreads quickly in wind',
    ],
    prevention: [
      'Use blast-resistant varieties in future seasons',
      'Balanced fertilization — avoid excess nitrogen',
      'Maintain proper plant spacing for airflow',
      'Timely planting to avoid high-risk weather periods',
    ],
    treatment_guidance:
      'Apply a systemic fungicide approved for rice blast. ' +
      'Tricyclazole-based products are commonly used — follow product label instructions. ' +
      'Consult your district agricultural office for locally available and approved products.',
    follow_up: [
      'Monitor for spread to panicles — neck blast is the most damaging stage',
      'Check 5–7 days after treatment for response',
      'Alert extension officer if disease is widespread across the field',
    ],
    uncertainty:
      'Image analysis shows characteristic blast symptoms. ' +
      'Neck blast cannot be confirmed from leaf images alone — inspect panicles directly.',
    isDemo: true,
  };
}

function getPotatoLateBlight(observations?: FarmerObservations): DiagnosisResult {
  const confidence = 82;
  return {
    crop: 'Potato',
    probable_issue: 'Late Blight',
    confidence,
    confidenceLevel: getConfidenceLevel(confidence),
    severity: 'high',
    symptoms: [
      'Water-soaked, irregularly shaped lesions on leaves',
      'White powdery fungal growth on underside of leaves in humid conditions',
      'Dark brown to black lesions expanding rapidly',
      'Affected tissue collapses and turns brown',
      'Entire plants may collapse within days in severe cases',
    ],
    possible_causes: [
      'Oomycete Phytophthora infestans (related to 1845 Irish Potato Famine pathogen)',
      'Cool (10–25°C), wet and humid conditions',
      'Poor drainage and waterlogged soil',
      'Infected seed tubers or nearby infected plants',
    ],
    recommended_actions: [
      'Do not delay — late blight spreads very quickly',
      'Apply approved fungicide within 24 hours if infection is confirmed',
      'Remove and destroy severely affected plants immediately',
      'Avoid working in field when foliage is wet to prevent spread',
      'Harvest remaining tubers early if disease is widespread',
    ],
    prevention: [
      'Use certified disease-free seed potatoes',
      'Apply preventive fungicide during high-risk (cool, wet) periods',
      'Choose resistant varieties for future crops',
      'Improve field drainage',
    ],
    treatment_guidance:
      'Use approved systemic fungicides such as metalaxyl-mancozeb combinations. ' +
      'Follow strict product label guidelines. ' +
      'Contact your agricultural extension officer immediately — late blight can devastate a field within a week.',
    follow_up: [
      'Monitor the field every 24–48 hours',
      'Check tubers at harvest for brown, rot-like symptoms',
      'Report widespread infection to local agricultural authorities',
    ],
    uncertainty:
      'Late blight has a distinctive appearance but can be confused with early blight or other water mold diseases. ' +
      'Expert confirmation is recommended given the severity of potential damage.',
    isDemo: true,
  };
}

function getCottonWiltMock(observations?: FarmerObservations): DiagnosisResult {
  const confidence = 71;
  return {
    crop: 'Cotton',
    probable_issue: 'Fusarium Wilt',
    confidence,
    confidenceLevel: getConfidenceLevel(confidence),
    severity: 'high',
    symptoms: [
      'Yellowing and wilting of leaves, often on one side of the plant initially',
      'Brown discoloration of vascular tissue when stem is cut',
      'Stunted growth compared to healthy plants nearby',
      'Premature leaf drop',
      'Plants may die before producing bolls',
    ],
    possible_causes: [
      'Fungal infection by Fusarium oxysporum f.sp. vasinfectum',
      'Soil-borne pathogen — survives many years in soil',
      'Warm soil temperatures (28–32°C) favor disease development',
      'Nematode damage creating entry points for fungus',
    ],
    recommended_actions: [
      'Remove and destroy affected plants to reduce soil inoculum',
      'Avoid irrigation if soil is already wet',
      'Do not replant cotton in this plot for at least 3 years',
      'Apply soil drench fungicide if in early stages and recommended locally',
    ],
    prevention: [
      'Use Fusarium-resistant cotton varieties',
      'Practice crop rotation with non-host crops',
      'Manage root-knot nematodes with approved nematicides or biofumigation',
      'Improve soil drainage and avoid waterlogging',
    ],
    treatment_guidance:
      'Fusarium wilt has limited curative options once established. ' +
      'Focus on preventing spread and soil management. ' +
      'Consult agricultural extension for soil fumigation options if the problem is widespread.',
    follow_up: [
      'Mark affected areas to avoid in next cotton planting',
      'Monitor surrounding plants for early wilt signs',
      'Test soil for nematode levels if problem is recurring',
    ],
    uncertainty:
      'Wilt diseases in cotton can be caused by Fusarium or Verticillium — both require lab testing for definitive identification. ' +
      'Visual diagnosis confidence is moderate — expert consultation recommended.',
    isDemo: true,
  };
}

function getGenericMock(crop: string, observations?: FarmerObservations): DiagnosisResult {
  const confidence = 63;
  return {
    crop,
    probable_issue: 'Fungal Leaf Spot Disease',
    confidence,
    confidenceLevel: getConfidenceLevel(confidence),
    severity: 'moderate',
    symptoms: [
      'Circular to irregular spots on leaf surface',
      'Discoloration ranging from brown to dark grey',
      'Spots may have yellow borders or halos',
      'Leaves may yellow and drop prematurely in severe cases',
    ],
    possible_causes: [
      'Fungal pathogen (specific identification requires closer analysis)',
      'Extended periods of high humidity and leaf wetness',
      'Overhead irrigation or rain splash spreading spores',
      'Mechanical or pest damage creating entry points',
    ],
    recommended_actions: [
      'Remove affected leaves and improve plant spacing for better airflow',
      'Avoid overhead irrigation — use drip or furrow methods',
      'Apply a broad-spectrum fungicide suitable for your crop if available locally',
      'Reduce humidity around plants where possible',
    ],
    prevention: [
      'Maintain balanced plant nutrition',
      'Avoid overcrowding plants',
      'Remove crop debris after harvest',
      'Use resistant varieties where available',
    ],
    treatment_guidance:
      'A general copper-based fungicide or mancozeb-based product may help control fungal leaf spots. ' +
      'Confirm product suitability for your crop with a local agricultural officer. ' +
      'Always follow label instructions.',
    follow_up: [
      'Monitor for spread over next 3–5 days',
      'Take clear photographs of both sides of affected leaves',
      'Consult a local agricultural extension officer for precise identification',
    ],
    uncertainty:
      'Confidence is moderate. The image does not provide sufficient detail for precise disease identification. ' +
      'We recommend taking additional photographs and consulting a local agricultural expert.',
    isDemo: true,
  };
}
