"""
AI-Based Mis-Selling Detection Prototype
A decentralized, privacy-safe AI solution for detecting mis-selling in financial products
by comparing marketing promises with real customer experiences.
"""

import json
import re
from datetime import datetime
from collections import defaultdict, Counter
from typing import Dict, List, Tuple, Any


# ============================================================================
# EXPECTATION ENGINE (NLP-based Promise Extraction)
# ============================================================================

class ExpectationEngine:
    """Extracts and structures promises from financial product documents."""
    
    def __init__(self):
        self.promise_keywords = {
            "returns": [
                "returns", "yield", "annual", "gain", "profit", "target",
                "expected", "historical", "performance", "growth"
            ],
            "risk": [
                "risk", "volatile", "volatility", "stable", "conservative",
                "aggressive", "downside", "protection", "security"
            ],
            "fees": [
                "fee", "charge", "cost", "expense", "ratio", "commission",
                "management", "hidden", "transparent", "annual"
            ],
            "lock_in": [
                "lock", "locked", "period", "restriction", "limit", "hold",
                "liquidity", "withdraw", "redemption", "anytime"
            ],
            "exit_loads": [
                "exit", "load", "redemption", "withdrawal", "penalty",
                "charge", "held"
            ],
            "capital": [
                "capital", "protection", "guaranteed", "preserve",
                "security", "insurance", "safeguard"
            ]
        }
    
    def extract_promises(self, document: Dict) -> Dict:
        """Extract and structure promises from a product document."""
        
        promise_profile = {
            "product_id": document.get("product_id"),
            "product_name": document.get("product_name"),
            "document_type": document.get("document_type"),
            "extraction_timestamp": datetime.now().isoformat(),
            "extracted_promises": []
        }
        
        # Use the pre-structured promises from the document
        for promise in document.get("promises", []):
            extracted = {
                "category": promise.get("category"),
                "promise_text": promise.get("text"),
                "detail": promise.get("detail"),
                "extracted": True
            }
            promise_profile["extracted_promises"].append(extracted)
        
        return promise_profile
    
    def generate_promise_profile(self, documents: List[Dict]) -> List[Dict]:
        """Generate promise profiles for all products."""
        profiles = []
        for doc in documents:
            profile = self.extract_promises(doc)
            profiles.append(profile)
        return profiles


# ============================================================================
# REALITY ENGINE (Sentiment Analysis & Topic Analysis)
# ============================================================================

class RealityEngine:
    """Analyzes customer feedback to understand actual product performance."""
    
    def __init__(self):
        # Sentiment lexicon (expanded for financial domain)
        self.positive_words = {
            "good", "great", "excellent", "positive", "satisfied", "happy",
            "reliable", "consistent", "steady", "transparent", "easy",
            "satisfied", "pleased", "loved", "wonderful", "perfect"
        }
        
        self.negative_words = {
            "bad", "poor", "terrible", "disappointed", "unhappy", "misleading",
            "hidden", "complicated", "lost", "down", "negative", "risk",
            "excessive", "high", "volatile", "worse", "awful", "underperforming",
            "incompetent", "charges", "surprise", "complaint"
        }
        
        # Topic keywords for complaint analysis
        self.complaint_topics = {
            "low_returns": [
                "returns", "performance", "gain", "profit", "yield",
                "expected", "promised", "below", "less", "underperform"
            ],
            "hidden_fees": [
                "fee", "charge", "hidden", "additional", "unexpected",
                "expense", "cost", "deducted", "administrative"
            ],
            "high_volatility": [
                "volatile", "volatility", "swing", "fluctuation", "loss",
                "downside", "risk", "correction", "decline"
            ],
            "poor_service": [
                "service", "slow", "complicated", "difficult", "delay",
                "wait", "process", "customer", "support", "responsive"
            ],
            "misleading_marketing": [
                "misleading", "promised", "claims", "don't match",
                "not as", "misrepresent", "marketing"
            ]
        }
    
    def analyze_sentiment(self, text: str) -> Tuple[str, float]:
        """Analyze sentiment of customer feedback text."""
        text_lower = text.lower()
        
        # Count sentiment words
        positive_count = sum(1 for word in self.positive_words if word in text_lower)
        negative_count = sum(1 for word in self.negative_words if word in text_lower)
        
        # Sentiment determination
        if positive_count > negative_count:
            sentiment = "Positive"
            score = min(1.0, positive_count / (positive_count + negative_count + 0.1))
        elif negative_count > positive_count:
            sentiment = "Negative"
            score = min(1.0, negative_count / (positive_count + negative_count + 0.1))
        else:
            sentiment = "Neutral"
            score = 0.5
        
        return sentiment, score
    
    def extract_topics(self, text: str) -> List[str]:
        """Extract complaint topics from feedback text."""
        text_lower = text.lower()
        detected_topics = []
        
        for topic, keywords in self.complaint_topics.items():
            if any(keyword in text_lower for keyword in keywords):
                detected_topics.append(topic)
        
        return detected_topics
    
    def analyze_feedback(self, feedback_list: List[Dict]) -> Dict:
        """Analyze all customer feedback for a product."""
        
        sentiments = []
        all_topics = []
        feedback_analysis = []
        
        for item in feedback_list:
            sentiment, score = self.analyze_sentiment(item.get("text", ""))
            topics = self.extract_topics(item.get("text", ""))
            
            feedback_analysis.append({
                "source": item.get("source"),
                "text": item.get("text"),
                "rating": item.get("rating"),
                "sentiment": sentiment,
                "sentiment_score": round(score, 2),
                "topics": topics
            })
            
            sentiments.append(sentiment)
            all_topics.extend(topics)
        
        # Calculate dissatisfaction index
        negative_count = sentiments.count("Negative")
        dissatisfaction_index = round(negative_count / len(sentiments), 2) if sentiments else 0
        
        # Top complaint topics
        topic_counts = Counter(all_topics)
        top_topics = [topic for topic, _ in topic_counts.most_common(3)]
        
        return {
            "total_feedback_analyzed": len(feedback_list),
            "sentiment_distribution": {
                "Positive": sentiments.count("Positive"),
                "Neutral": sentiments.count("Neutral"),
                "Negative": sentiments.count("Negative")
            },
            "dissatisfaction_index": dissatisfaction_index,
            "top_complaint_topics": top_topics,
            "feedback_details": feedback_analysis
        }


# ============================================================================
# COMPARISON ENGINE (Expectation vs Reality)
# ============================================================================

class ComparisonEngine:
    """Compares promises with customer experiences to identify mis-selling risks."""
    
    def __init__(self):
        self.risk_severity_map = {
            "Low": 25,
            "Medium": 50,
            "High": 75
        }
    
    def identify_mismatches(self, promises: List[Dict], 
                           feedback_analysis: Dict) -> List[Dict]:
        """Identify gaps between promises and reality."""
        
        mismatches = []
        dissatisfaction_index = feedback_analysis.get("dissatisfaction_index", 0)
        top_topics = feedback_analysis.get("top_complaint_topics", [])
        
        # Map promises to complaint topics
        promise_topic_mapping = {
            "expected_returns": "low_returns",
            "fees": "hidden_fees",
            "risk_level": "high_volatility",
            "lock_in": "poor_service",
            "exit_loads": "poor_service"
        }
        
        for promise in promises:
            category = promise.get("category")
            mapped_topic = promise_topic_mapping.get(category)
            
            # Check if this promise's category has complaints
            has_complaint = mapped_topic in top_topics
            
            if has_complaint or dissatisfaction_index > 0.3:
                # Determine severity based on complaint frequency
                if mapped_topic in top_topics[:1]:  # Top complaint
                    severity = "High"
                elif mapped_topic in top_topics[:2]:  # Second top
                    severity = "Medium"
                else:
                    severity = "Low" if dissatisfaction_index < 0.4 else "Medium"
                
                mismatch = {
                    "promise_category": category,
                    "promise_text": promise.get("promise_text"),
                    "customer_complaint_topic": mapped_topic,
                    "severity": severity,
                    "severity_score": self.risk_severity_map.get(severity, 0),
                    "evidence": f"Complaint topic '{mapped_topic}' detected with dissatisfaction index {dissatisfaction_index}"
                }
                mismatches.append(mismatch)
        
        return mismatches
    
    def calculate_mis_selling_risk_score(self, mismatches: List[Dict],
                                        dissatisfaction_index: float) -> int:
        """Calculate overall mis-selling risk score (0-100)."""
        
        if not mismatches:
            base_score = int(dissatisfaction_index * 100)
        else:
            # Average severity of mismatches weighted by dissatisfaction
            severity_scores = [m.get("severity_score", 0) for m in mismatches]
            avg_severity = sum(severity_scores) / len(severity_scores) if severity_scores else 0
            
            # Weight by dissatisfaction index
            base_score = int((avg_severity * 0.6) + (dissatisfaction_index * 40))
        
        return min(100, max(0, base_score))
    
    def generate_risk_analysis(self, product_id: str, 
                              promises: List[Dict],
                              feedback_analysis: Dict) -> Dict:
        """Generate comprehensive risk analysis."""
        
        mismatches = self.identify_mismatches(promises, feedback_analysis)
        risk_score = self.calculate_mis_selling_risk_score(
            mismatches,
            feedback_analysis.get("dissatisfaction_index", 0)
        )
        
        # Determine risk level
        if risk_score < 30:
            risk_level = "Low"
        elif risk_score < 60:
            risk_level = "Medium"
        else:
            risk_level = "High"
        
        return {
            "product_id": product_id,
            "analysis_timestamp": datetime.now().isoformat(),
            "identified_mismatches": mismatches,
            "mismatch_count": len(mismatches),
            "overall_mis_selling_risk_score": risk_score,
            "risk_level": risk_level,
            "customer_dissatisfaction_index": feedback_analysis.get("dissatisfaction_index", 0),
            "main_complaint_drivers": feedback_analysis.get("top_complaint_topics", [])
        }


# ============================================================================
# REGULATORY INSIGHT GENERATOR
# ============================================================================

class RegulatoryInsightGenerator:
    """Generates regulatory insights and summaries."""
    
    def generate_summary(self, product_name: str, risk_analysis: Dict,
                        feedback_analysis: Dict) -> str:
        """Generate a non-technical regulatory summary (max 150 words)."""
        
        risk_score = risk_analysis.get("overall_mis_selling_risk_score", 0)
        risk_level = risk_analysis.get("risk_level", "Unknown")
        mismatches = risk_analysis.get("identified_mismatches", [])
        topics = feedback_analysis.get("top_complaint_topics", [])
        
        # Build summary
        summary = f"PRODUCT: {product_name}\n"
        summary += f"MIS-SELLING RISK SCORE: {risk_score}/100 ({risk_level})\n\n"
        
        summary += "KEY FINDINGS:\n"
        if mismatches:
            summary += f"- Identified {len(mismatches)} promise-reality gaps\n"
            top_mismatch = mismatches[0]
            summary += f"- Primary gap: {top_mismatch['promise_category']} vs. {top_mismatch['customer_complaint_topic']}\n"
        
        if topics:
            summary += f"- Main customer concerns: {', '.join(topics[:3])}\n"
        
        summary += "\nREGULATORY ACTION:\n"
        if risk_level == "High":
            summary += "- PRIORITY: Immediate investigation recommended\n"
            summary += "- Review marketing materials for accuracy\n"
            summary += "- Audit customer complaints for patterns\n"
        elif risk_level == "Medium":
            summary += "- PRIORITY: Monitor closely\n"
            summary += "- Request clarification on promises\n"
            summary += "- Conduct customer satisfaction audit\n"
        else:
            summary += "- PRIORITY: Routine monitoring\n"
            summary += "- Continue regular oversight\n"
        
        return summary
    
    def generate_regulatory_report(self, all_analyses: List[Dict],
                                   all_feedback: List[Dict]) -> List[str]:
        """Generate summaries for all products."""
        
        summaries = []
        
        for analysis in all_analyses:
            product_id = analysis.get("product_id")
            
            # Find corresponding feedback
            feedback_for_product = [
                f for f in all_feedback 
                if f["product_id"] == product_id
            ]
            
            # Find feedback analysis
            feedback_analysis = {}
            if feedback_for_product:
                engine = RealityEngine()
                feedback_analysis = engine.analyze_feedback(feedback_for_product)
            
            # Get product name from analysis context
            product_name = product_id
            
            summary = self.generate_summary(
                product_name,
                analysis,
                feedback_analysis
            )
            summaries.append(summary)
        
        return summaries


# ============================================================================
# MAIN ORCHESTRATION
# ============================================================================

class MisSellingDetectionSystem:
    """Main system that orchestrates all engines."""
    
    def __init__(self):
        self.expectation_engine = ExpectationEngine()
        self.reality_engine = RealityEngine()
        self.comparison_engine = ComparisonEngine()
        self.insight_generator = RegulatoryInsightGenerator()
    
    def run_analysis(self, product_documents: List[Dict],
                    customer_feedback: List[Dict]) -> Dict:
        """Execute complete mis-selling detection analysis."""
        
        results = {
            "analysis_metadata": {
                "timestamp": datetime.now().isoformat(),
                "products_analyzed": len(set(d.get("product_id") for d in product_documents)),
                "feedback_samples": len(customer_feedback)
            },
            "promise_profiles": [],
            "customer_experience_reports": [],
            "mis_selling_risk_analyses": [],
            "regulatory_summaries": []
        }
        
        # Group feedback by product
        feedback_by_product = defaultdict(list)
        for item in customer_feedback:
            feedback_by_product[item["product_id"]].append(item)
        
        # STEP 1: Extract promises
        promise_profiles = self.expectation_engine.generate_promise_profile(
            product_documents
        )
        results["promise_profiles"] = promise_profiles
        
        # STEP 2 & 3: Analyze feedback and generate risk analysis
        for doc in product_documents:
            product_id = doc.get("product_id")
            product_name = doc.get("product_name")
            
            # Get feedback for this product
            feedback = feedback_by_product.get(product_id, [])
            
            # Reality Engine: Analyze feedback
            feedback_analysis = self.reality_engine.analyze_feedback(feedback)
            feedback_analysis["product_id"] = product_id
            feedback_analysis["product_name"] = product_name
            results["customer_experience_reports"].append(feedback_analysis)
            
            # Comparison Engine: Identify risks
            promises = doc.get("promises", [])
            risk_analysis = self.comparison_engine.generate_risk_analysis(
                product_id,
                promises,
                feedback_analysis
            )
            risk_analysis["product_name"] = product_name
            results["mis_selling_risk_analyses"].append(risk_analysis)
            
            # Regulatory Summary
            summary = self.insight_generator.generate_summary(
                product_name,
                risk_analysis,
                feedback_analysis
            )
            results["regulatory_summaries"].append({
                "product_id": product_id,
                "product_name": product_name,
                "summary": summary
            })
        
        return results
    
    def save_results(self, results: Dict, output_dir: str):
        """Save results to JSON files."""
        
        # 1. Promise Profiles
        with open(f"{output_dir}/1_promise_profiles.json", "w") as f:
            json.dump(results["promise_profiles"], f, indent=2)
        
        # 2. Customer Experience Reports
        with open(f"{output_dir}/2_customer_experience_reports.json", "w") as f:
            json.dump(results["customer_experience_reports"], f, indent=2)
        
        # 3. Mis-selling Risk Analyses
        with open(f"{output_dir}/3_mis_selling_risk_analysis.json", "w") as f:
            json.dump(results["mis_selling_risk_analyses"], f, indent=2)
        
        # 4. Regulatory Summaries (text format)
        with open(f"{output_dir}/4_regulatory_summaries.txt", "w") as f:
            for item in results["regulatory_summaries"]:
                f.write("=" * 80 + "\n")
                f.write(item["summary"])
                f.write("\n\n")
        
        print(f"✓ Results saved to {output_dir}/")
        print(f"  - Promise Profiles: 1_promise_profiles.json")
        print(f"  - Customer Experience: 2_customer_experience_reports.json")
        print(f"  - Risk Analysis: 3_mis_selling_risk_analysis.json")
        print(f"  - Regulatory Summary: 4_regulatory_summaries.txt")


# ============================================================================
# EXECUTION
# ============================================================================

if __name__ == "__main__":
    # Load data
    with open("data/product_documents.json", "r") as f:
        docs = json.load(f)
    
    with open("data/consumer_feedback.json", "r") as f:
        feedback = json.load(f)
    
    # Initialize and run system
    system = MisSellingDetectionSystem()
    results = system.run_analysis(docs["products"], feedback["feedback_data"])
    
    # Save results
    system.save_results(results, "output")
    
    # Print summary
    print("\n" + "="*80)
    print("MIS-SELLING DETECTION ANALYSIS COMPLETE")
    print("="*80)
    print(f"Analysis Timestamp: {results['analysis_metadata']['timestamp']}")
    print(f"Products Analyzed: {results['analysis_metadata']['products_analyzed']}")
    print(f"Feedback Samples: {results['analysis_metadata']['feedback_samples']}")
    print("\nRISK SCORES:")
    for analysis in results["mis_selling_risk_analyses"]:
        score = analysis["overall_mis_selling_risk_score"]
        level = analysis["risk_level"]
        print(f"  {analysis['product_name']}: {score}/100 ({level})")
