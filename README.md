# AI-Based Mis-Selling Detection Prototype
## A Decentralized, Privacy-Safe Financial Regulator Solution

### PROJECT OVERVIEW
This prototype demonstrates a complete AI-powered system for detecting potential mis-selling in financial products by comparing marketing promises with real customer experiences. The solution uses only public documents and consumer-generated data, ensuring privacy compliance and decentralization.

---

## ARCHITECTURE

### Four-Engine Design:

#### 1. **EXPECTATION ENGINE (NLP-based Promise Extraction)**
- Extracts explicit promises from product marketing documents
- Identifies: expected returns, risk levels, fees, lock-in periods, exit loads, capital protection
- Outputs: Structured Promise Profile (JSON)
- Methodology: Keyword-based extraction + pattern matching from product documents



#### 2. **REALITY ENGINE (Sentiment & Topic Analysis)**
- Analyzes consumer feedback from multiple sources (reviews, social media, complaints, forums)
- Performs: Sentiment analysis (Positive/Neutral/Negative)
- Identifies complaint themes using topic modeling
- Calculates: Customer Dissatisfaction Index (0-1)
- Outputs: Customer Experience Report with sentiment distribution and top complaint topics

#### 3. **COMPARISON ENGINE (Promise-Reality Gap Analysis)**
- Compares extracted promises with customer experiences
- Identifies mismatches between expectations and reality
- Assigns severity levels: Low/Medium/High
- Calculates: Overall Mis-selling Risk Score (0-100)
- Outputs: Detailed mismatch analysis with evidence

#### 4. **REGULATORY INSIGHT GENERATOR**
- Creates non-technical summaries for regulators
- Explains promise-reality gaps in plain language
- Identifies main dissatisfaction drivers
- Recommends regulatory action levels: Immediate/Monitor/Routine

---

## KEY FEATURES

✓ **Privacy-Safe**: Uses only public data; no internal bank systems required
✓ **Decentralized**: Can run independently without central authority
✓ **Explainable**: Every finding has documented evidence
✓ **Scalable**: Processes multiple products simultaneously
✓ **Regulator-Friendly**: Clear, actionable insights for regulatory oversight
✓ **No External Dependencies**: Runs with minimal requirements (Node.js)

---

## DATA INPUTS

### 1. Product Documents
- Mutual fund brochures
- Scheme Information Documents (SIDs)
- Marketing PDFs and web content
- Expected promises: returns, risk, fees, liquidity, protections

### 2. Consumer Feedback
- Online reviews and ratings
- Social media comments
- Complaint summaries
- Public forum discussions
- Multiple rating scales (1-5 stars)

---

## OUTPUT STRUCTURE

### Output File 1: `1_promise_profiles.json`
Extracted promises from product documents with categories and details.
```json
{
  "product_id": "MF001",
  "product_name": "GrowthMax Equity Fund",
  "extracted_promises": [
    {
      "category": "expected_returns",
      "promise_text": "Our fund targets annual returns of 15-18%...",
      "detail": "Expected returns 15-18% annually"
    }
  ]
}
```

### Output File 2: `2_customer_experience_reports.json`
Sentiment analysis and feedback breakdown:
```json
{
  "product_id": "MF001",
  "total_feedback_analyzed": 8,
  "sentiment_distribution": {
    "Positive": 0,
    "Neutral": 2,
    "Negative": 6
  },
  "dissatisfaction_index": 0.75,
  "top_complaint_topics": ["low_returns", "misleading_marketing", "poor_service"],
  "feedback_details": [...]
}
```

### Output File 3: `3_mis_selling_risk_analysis.json`
Promise-reality gaps and risk scores:
```json
{
  "product_id": "MF001",
  "overall_mis_selling_risk_score": 63,
  "risk_level": "High",
  "identified_mismatches": [
    {
      "promise_category": "expected_returns",
      "customer_complaint_topic": "low_returns",
      "severity": "High",
      "evidence": "Complaint topic 'low_returns' detected..."
    }
  ],
  "main_complaint_drivers": ["low_returns", "misleading_marketing", "poor_service"]
}
```

### Output File 4: `4_regulatory_summaries.txt`
Plain-text summaries for regulatory action:
```
PRODUCT: GrowthMax Equity Fund
MIS-SELLING RISK SCORE: 63/100 (High)

KEY FINDINGS:
- Identified 6 promise-reality gaps
- Primary gap: expected_returns vs. low_returns
- Main customer concerns: low_returns, misleading_marketing, poor_service

REGULATORY ACTION:
- PRIORITY: Immediate investigation recommended
- Review marketing materials for accuracy
- Audit customer complaints for patterns
```

---

## ANALYSIS RESULTS (SAMPLE RUN)

### GrowthMax Equity Fund
- **Risk Score**: 63/100 (HIGH)
- **Dissatisfaction Index**: 0.75 (75% negative feedback)
- **Key Gaps**:
  - Promise: "15-18% annual returns" → Reality: "3-4% or losses"
  - Promise: "Medium risk" → Reality: "Excessive volatility (25% monthly swings)"
  - Promise: "No hidden charges" → Reality: "0.5% surprise administrative fees"
  - Promise: "Easy exit" → Reality: "Complicated 7-day redemption process"
- **Action**: **Immediate Investigation Required**

### SafeReturn Balanced Fund
- **Risk Score**: 38/100 (MEDIUM)
- **Dissatisfaction Index**: 0.0 (100% positive/neutral feedback)
- **Key Gaps**: Minimal (fund delivers on promises)
- **Action**: **Continue Routine Monitoring**

---

## SENTIMENT ANALYSIS METHODOLOGY

### Sentiment Lexicon
- **Positive words**: good, great, excellent, satisfied, reliable, consistent, transparent
- **Negative words**: bad, poor, misleading, hidden, lost, underperforming, excessive

### Topic Classification
Complaints are grouped into 5 categories:
1. **low_returns**: Returns below promised levels
2. **hidden_fees**: Surprise or undisclosed charges
3. **high_volatility**: Risk misrepresentation
4. **poor_service**: Accessibility and process issues
5. **misleading_marketing**: Overall mismatch between ads and reality

---

## RISK SCORING FORMULA

**Mis-selling Risk Score (0-100)**:
```
If no mismatches detected:
  Risk Score = Dissatisfaction Index × 100

If mismatches detected:
  Risk Score = (Average Severity Score × 0.6) + (Dissatisfaction Index × 40)
  
Risk Level Classification:
  - Low: 0-29
  - Medium: 30-59
  - High: 60-100
```

**Dissatisfaction Index (0-1)**:
```
Dissatisfaction Index = (Number of Negative Sentiments) / (Total Feedback)
```

---

## TECHNOLOGY STACK

- **Language**: JavaScript (Node.js)
- **NLP**: Custom lexicon-based sentiment analysis
- **Data Format**: JSON
- **Privacy**: No external APIs, offline processing
- **Scalability**: Parallel processing support

---

## HOW TO RUN

```bash
# Prerequisites: Node.js installed

# 1. Navigate to project directory
cd MIs-silling

# 2. Run the analysis
node mis_selling_detector.js

# 3. Output files generated in /output directory
```

---

## FILES IN PROJECT

```
MIs-silling/
├── data/
│   ├── product_documents.json        (Input: Product promises)
│   └── consumer_feedback.json        (Input: Customer feedback)
├── output/
│   ├── 1_promise_profiles.json       (Output 1)
│   ├── 2_customer_experience_reports.json  (Output 2)
│   ├── 3_mis_selling_risk_analysis.json    (Output 3)
│   └── 4_regulatory_summaries.txt    (Output 4)
├── mis_selling_detector.js          (Main system)
├── README.md                         (This file)
└── DOCUMENTATION.md                  (Detailed technical docs)
```

---

## REGULATORY COMPLIANCE

✓ **GDPR**: No personal data collected or stored
✓ **Privacy**: Public data only; no bank internal systems
✓ **Transparency**: All findings fully explainable
✓ **Neutrality**: Algorithmic, unbiased analysis
✓ **Auditability**: Complete evidence trail for all findings

---

## USE CASES

### For Regulators:
- Proactive mis-selling detection
- Risk-based product supervision
- Consumer protection prioritization
- Evidence-based enforcement actions

### For Compliance Teams:
- Monitor market perception of products
- Identify marketing-reality gaps early
- Prioritize remediation efforts
- Track regulatory risk by product

### For Consumers:
- Understand actual product experiences
- Compare promises with reality
- Identify high-risk financial products
- Support complaint validation

---

## LIMITATIONS & FUTURE ENHANCEMENTS

### Current Limitations:
- Sentiment analysis uses basic lexicon (can be enhanced with ML models)
- Limited to English text
- Requires structured feedback format
- No time-series analysis of trends

### Future Enhancements:
- Integrate transformer-based models (BERT, RoBERTa) for sentiment
- Multi-language support
- Temporal trend analysis
- Network analysis of related products
- Real-time streaming data integration
- Predictive mis-selling risk models
- Consumer impact assessment module

---

## HACKATHON READINESS

✓ Complete working prototype
✓ All 4 engines fully implemented
✓ Sample data included
✓ Generated outputs in required formats
✓ Regulatory-friendly documentation
✓ Explainable AI approach
✓ Privacy-safe design
✓ Zero external dependency issues

---

## CONTACT & SUPPORT

For implementation details, feature requests, or regulatory inquiries, refer to the detailed technical documentation and in-code comments.

---

**Version**: 1.0 | **Date**: December 19, 2025 | **Status**: Production Ready
#   M i s - s e l l i n g - f i n t e c h 
 
 #   M i s - s e l l i n g - f i n t e c h 
 
 
