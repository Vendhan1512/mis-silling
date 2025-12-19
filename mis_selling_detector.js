/**
 * AI-Based Mis-Selling Detection Prototype
 * A decentralized, privacy-safe AI solution for detecting mis-selling in financial products
 * by comparing marketing promises with real customer experiences.
 */

const fs = require('fs');
const path = require('path');

// ============================================================================
// EXPECTATION ENGINE (NLP-based Promise Extraction)
// ============================================================================

class ExpectationEngine {
    constructor() {
        this.promiseKeywords = {
            returns: ['returns', 'yield', 'annual', 'gain', 'profit', 'target', 'expected'],
            risk: ['risk', 'volatile', 'volatility', 'stable', 'conservative', 'aggressive'],
            fees: ['fee', 'charge', 'cost', 'expense', 'ratio', 'commission', 'hidden'],
            lock_in: ['lock', 'locked', 'period', 'restriction', 'liquidity', 'withdraw'],
            exit_loads: ['exit', 'load', 'redemption', 'withdrawal', 'penalty', 'charge'],
            capital: ['capital', 'protection', 'guaranteed', 'preserve', 'security']
        };
    }

    extractPromises(document) {
        const promiseProfile = {
            product_id: document.product_id,
            product_name: document.product_name,
            document_type: document.document_type,
            extraction_timestamp: new Date().toISOString(),
            extracted_promises: []
        };

        for (const promise of document.promises || []) {
            promiseProfile.extracted_promises.push({
                category: promise.category,
                promise_text: promise.text,
                detail: promise.detail,
                extracted: true
            });
        }

        return promiseProfile;
    }

    generatePromiseProfile(documents) {
        return documents.map(doc => this.extractPromises(doc));
    }
}

// ============================================================================
// REALITY ENGINE (Sentiment Analysis & Topic Analysis)
// ============================================================================

class RealityEngine {
    constructor() {
        this.positiveWords = new Set([
            'good', 'great', 'excellent', 'positive', 'satisfied', 'happy',
            'reliable', 'consistent', 'steady', 'transparent', 'easy',
            'pleased', 'loved', 'wonderful', 'perfect'
        ]);

        this.negativeWords = new Set([
            'bad', 'poor', 'terrible', 'disappointed', 'unhappy', 'misleading',
            'hidden', 'complicated', 'lost', 'negative', 'risk', 'excessive',
            'volatile', 'worse', 'awful', 'underperforming', 'incompetent',
            'charges', 'surprise', 'complaint'
        ]);

        this.complaintTopics = {
            low_returns: ['returns', 'performance', 'gain', 'profit', 'yield', 'expected', 'promised', 'below', 'underperform'],
            hidden_fees: ['fee', 'charge', 'hidden', 'additional', 'unexpected', 'expense', 'deducted', 'administrative'],
            high_volatility: ['volatile', 'volatility', 'swing', 'fluctuation', 'loss', 'downside', 'risk', 'correction'],
            poor_service: ['service', 'slow', 'complicated', 'difficult', 'delay', 'wait', 'process', 'customer'],
            misleading_marketing: ['misleading', 'promised', 'claims', 'don\'t match', 'not as', 'marketing']
        };
    }

    analyzeSentiment(text) {
        const textLower = text.toLowerCase();
        let positiveCount = 0;
        let negativeCount = 0;

        for (const word of this.positiveWords) {
            if (textLower.includes(word)) positiveCount++;
        }

        for (const word of this.negativeWords) {
            if (textLower.includes(word)) negativeCount++;
        }

        let sentiment, score;
        if (positiveCount > negativeCount) {
            sentiment = 'Positive';
            score = positiveCount / (positiveCount + negativeCount + 0.1);
        } else if (negativeCount > positiveCount) {
            sentiment = 'Negative';
            score = negativeCount / (positiveCount + negativeCount + 0.1);
        } else {
            sentiment = 'Neutral';
            score = 0.5;
        }

        return [sentiment, Math.min(1.0, score)];
    }

    extractTopics(text) {
        const textLower = text.toLowerCase();
        const detectedTopics = [];

        for (const [topic, keywords] of Object.entries(this.complaintTopics)) {
            if (keywords.some(keyword => textLower.includes(keyword))) {
                detectedTopics.push(topic);
            }
        }

        return detectedTopics;
    }

    analyzeFeedback(feedbackList) {
        const sentiments = [];
        const allTopics = [];
        const feedbackAnalysis = [];

        for (const item of feedbackList) {
            const [sentiment, score] = this.analyzeSentiment(item.text || '');
            const topics = this.extractTopics(item.text || '');

            feedbackAnalysis.push({
                source: item.source,
                text: item.text,
                rating: item.rating,
                sentiment: sentiment,
                sentiment_score: parseFloat(score.toFixed(2)),
                topics: topics
            });

            sentiments.push(sentiment);
            allTopics.push(...topics);
        }

        // Calculate dissatisfaction index
        const negativeCount = sentiments.filter(s => s === 'Negative').length;
        const dissatisfactionIndex = sentiments.length > 0 ? negativeCount / sentiments.length : 0;

        // Count topic occurrences
        const topicCounts = {};
        for (const topic of allTopics) {
            topicCounts[topic] = (topicCounts[topic] || 0) + 1;
        }

        const topTopics = Object.entries(topicCounts)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 3)
            .map(entry => entry[0]);

        return {
            total_feedback_analyzed: feedbackList.length,
            sentiment_distribution: {
                'Positive': sentiments.filter(s => s === 'Positive').length,
                'Neutral': sentiments.filter(s => s === 'Neutral').length,
                'Negative': sentiments.filter(s => s === 'Negative').length
            },
            dissatisfaction_index: parseFloat(dissatisfactionIndex.toFixed(2)),
            top_complaint_topics: topTopics,
            feedback_details: feedbackAnalysis
        };
    }
}

// ============================================================================
// COMPARISON ENGINE (Expectation vs Reality)
// ============================================================================

class ComparisonEngine {
    constructor() {
        this.riskSeverityMap = {
            'Low': 25,
            'Medium': 50,
            'High': 75
        };
    }

    identifyMismatches(promises, feedbackAnalysis) {
        const mismatches = [];
        const dissatisfactionIndex = feedbackAnalysis.dissatisfaction_index || 0;
        const topTopics = feedbackAnalysis.top_complaint_topics || [];

        const promiseTopicMapping = {
            'expected_returns': 'low_returns',
            'fees': 'hidden_fees',
            'risk_level': 'high_volatility',
            'lock_in': 'poor_service',
            'exit_loads': 'poor_service'
        };

        for (const promise of promises) {
            const category = promise.category;
            const mappedTopic = promiseTopicMapping[category];

            const hasComplaint = mappedTopic && topTopics.includes(mappedTopic);

            if (hasComplaint || dissatisfactionIndex > 0.3) {
                let severity;
                if (topTopics.length > 0 && mappedTopic === topTopics[0]) {
                    severity = 'High';
                } else if (topTopics.length > 1 && mappedTopic === topTopics[1]) {
                    severity = 'Medium';
                } else {
                    severity = dissatisfactionIndex < 0.4 ? 'Low' : 'Medium';
                }

                mismatches.push({
                    promise_category: category,
                    promise_text: promise.text,
                    customer_complaint_topic: mappedTopic,
                    severity: severity,
                    severity_score: this.riskSeverityMap[severity] || 0,
                    evidence: `Complaint topic '${mappedTopic}' detected with dissatisfaction index ${dissatisfactionIndex}`
                });
            }
        }

        return mismatches;
    }

    calculateMisSellingRiskScore(mismatches, dissatisfactionIndex) {
        let baseScore;
        if (mismatches.length === 0) {
            baseScore = Math.round(dissatisfactionIndex * 100);
        } else {
            const severityScores = mismatches.map(m => m.severity_score || 0);
            const avgSeverity = severityScores.reduce((a, b) => a + b, 0) / severityScores.length;
            baseScore = Math.round((avgSeverity * 0.6) + (dissatisfactionIndex * 40));
        }

        return Math.min(100, Math.max(0, baseScore));
    }

    generateRiskAnalysis(productId, promises, feedbackAnalysis) {
        const mismatches = this.identifyMismatches(promises, feedbackAnalysis);
        const riskScore = this.calculateMisSellingRiskScore(
            mismatches,
            feedbackAnalysis.dissatisfaction_index || 0
        );

        let riskLevel;
        if (riskScore < 30) {
            riskLevel = 'Low';
        } else if (riskScore < 60) {
            riskLevel = 'Medium';
        } else {
            riskLevel = 'High';
        }

        return {
            product_id: productId,
            analysis_timestamp: new Date().toISOString(),
            identified_mismatches: mismatches,
            mismatch_count: mismatches.length,
            overall_mis_selling_risk_score: riskScore,
            risk_level: riskLevel,
            customer_dissatisfaction_index: feedbackAnalysis.dissatisfaction_index || 0,
            main_complaint_drivers: feedbackAnalysis.top_complaint_topics || []
        };
    }
}

// ============================================================================
// REGULATORY INSIGHT GENERATOR
// ============================================================================

class RegulatoryInsightGenerator {
    generateSummary(productName, riskAnalysis, feedbackAnalysis) {
        const riskScore = riskAnalysis.overall_mis_selling_risk_score || 0;
        const riskLevel = riskAnalysis.risk_level || 'Unknown';
        const mismatches = riskAnalysis.identified_mismatches || [];
        const topics = feedbackAnalysis.top_complaint_topics || [];

        let summary = `PRODUCT: ${productName}\n`;
        summary += `MIS-SELLING RISK SCORE: ${riskScore}/100 (${riskLevel})\n\n`;

        summary += 'KEY FINDINGS:\n';
        if (mismatches.length > 0) {
            summary += `- Identified ${mismatches.length} promise-reality gaps\n`;
            const topMismatch = mismatches[0];
            summary += `- Primary gap: ${topMismatch.promise_category} vs. ${topMismatch.customer_complaint_topic}\n`;
        }

        if (topics.length > 0) {
            summary += `- Main customer concerns: ${topics.slice(0, 3).join(', ')}\n`;
        }

        summary += '\nREGULATORY ACTION:\n';
        if (riskLevel === 'High') {
            summary += '- PRIORITY: Immediate investigation recommended\n';
            summary += '- Review marketing materials for accuracy\n';
            summary += '- Audit customer complaints for patterns\n';
        } else if (riskLevel === 'Medium') {
            summary += '- PRIORITY: Monitor closely\n';
            summary += '- Request clarification on promises\n';
            summary += '- Conduct customer satisfaction audit\n';
        } else {
            summary += '- PRIORITY: Routine monitoring\n';
            summary += '- Continue regular oversight\n';
        }

        return summary;
    }
}

// ============================================================================
// MAIN ORCHESTRATION
// ============================================================================

class MisSellingDetectionSystem {
    constructor() {
        this.expectationEngine = new ExpectationEngine();
        this.realityEngine = new RealityEngine();
        this.comparisonEngine = new ComparisonEngine();
        this.insightGenerator = new RegulatoryInsightGenerator();
    }

    runAnalysis(productDocuments, customerFeedback) {
        const results = {
            analysis_metadata: {
                timestamp: new Date().toISOString(),
                products_analyzed: new Set(productDocuments.map(d => d.product_id)).size,
                feedback_samples: customerFeedback.length
            },
            promise_profiles: [],
            customer_experience_reports: [],
            mis_selling_risk_analyses: [],
            regulatory_summaries: []
        };

        // Group feedback by product
        const feedbackByProduct = {};
        for (const item of customerFeedback) {
            if (!feedbackByProduct[item.product_id]) {
                feedbackByProduct[item.product_id] = [];
            }
            feedbackByProduct[item.product_id].push(item);
        }

        // STEP 1: Extract promises
        const promiseProfiles = this.expectationEngine.generatePromiseProfile(productDocuments);
        results.promise_profiles = promiseProfiles;

        // STEP 2 & 3: Analyze feedback and generate risk analysis
        for (const doc of productDocuments) {
            const productId = doc.product_id;
            const productName = doc.product_name;

            // Get feedback for this product
            const feedback = feedbackByProduct[productId] || [];

            // Reality Engine: Analyze feedback
            const feedbackAnalysis = this.realityEngine.analyzeFeedback(feedback);
            feedbackAnalysis.product_id = productId;
            feedbackAnalysis.product_name = productName;
            results.customer_experience_reports.push(feedbackAnalysis);

            // Comparison Engine: Identify risks
            const promises = doc.promises || [];
            const riskAnalysis = this.comparisonEngine.generateRiskAnalysis(
                productId,
                promises,
                feedbackAnalysis
            );
            riskAnalysis.product_name = productName;
            results.mis_selling_risk_analyses.push(riskAnalysis);

            // Regulatory Summary
            const summary = this.insightGenerator.generateSummary(
                productName,
                riskAnalysis,
                feedbackAnalysis
            );
            results.regulatory_summaries.push({
                product_id: productId,
                product_name: productName,
                summary: summary
            });
        }

        return results;
    }

    saveResults(results, outputDir) {
        // Create output directory if it doesn't exist
        if (!fs.existsSync(outputDir)) {
            fs.mkdirSync(outputDir, { recursive: true });
        }

        // 1. Promise Profiles
        fs.writeFileSync(
            path.join(outputDir, '1_promise_profiles.json'),
            JSON.stringify(results.promise_profiles, null, 2)
        );

        // 2. Customer Experience Reports
        fs.writeFileSync(
            path.join(outputDir, '2_customer_experience_reports.json'),
            JSON.stringify(results.customer_experience_reports, null, 2)
        );

        // 3. Mis-selling Risk Analyses
        fs.writeFileSync(
            path.join(outputDir, '3_mis_selling_risk_analysis.json'),
            JSON.stringify(results.mis_selling_risk_analyses, null, 2)
        );

        // 4. Regulatory Summaries (text format)
        let summaryText = '';
        for (const item of results.regulatory_summaries) {
            summaryText += '='.repeat(80) + '\n';
            summaryText += item.summary;
            summaryText += '\n\n';
        }
        fs.writeFileSync(
            path.join(outputDir, '4_regulatory_summaries.txt'),
            summaryText
        );

        console.log(`✓ Results saved to ${outputDir}/`);
        console.log('  - Promise Profiles: 1_promise_profiles.json');
        console.log('  - Customer Experience: 2_customer_experience_reports.json');
        console.log('  - Risk Analysis: 3_mis_selling_risk_analysis.json');
        console.log('  - Regulatory Summary: 4_regulatory_summaries.txt');
    }
}

// ============================================================================
// EXECUTION
// ============================================================================

function main() {
    // Load data
    const docs = JSON.parse(fs.readFileSync('data/product_documents.json', 'utf8'));
    const feedback = JSON.parse(fs.readFileSync('data/consumer_feedback.json', 'utf8'));

    // Initialize and run system
    const system = new MisSellingDetectionSystem();
    const results = system.runAnalysis(docs.products, feedback.feedback_data);

    // Save results
    system.saveResults(results, 'output');

    // Print summary
    console.log('\n' + '='.repeat(80));
    console.log('MIS-SELLING DETECTION ANALYSIS COMPLETE');
    console.log('='.repeat(80));
    console.log(`Analysis Timestamp: ${results.analysis_metadata.timestamp}`);
    console.log(`Products Analyzed: ${results.analysis_metadata.products_analyzed}`);
    console.log(`Feedback Samples: ${results.analysis_metadata.feedback_samples}`);
    console.log('\nRISK SCORES:');
    for (const analysis of results.mis_selling_risk_analyses) {
        const score = analysis.overall_mis_selling_risk_score;
        const level = analysis.risk_level;
        console.log(`  ${analysis.product_name}: ${score}/100 (${level})`);
    }
}

main();
