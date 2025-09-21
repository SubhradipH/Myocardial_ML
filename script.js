 
        // Global variables
        let analysisResults = {};
        
        // File upload handling
        document.getElementById('medicalFile').addEventListener('change', function(e) {
            const label = document.getElementById('fileLabel');
            if (e.target.files.length > 0) {
                label.textContent = e.target.files[0].name;
            } else {
                label.textContent = 'Choose PDF file or drag and drop';
            }
        });

        // Form submission
        document.getElementById('heartForm').addEventListener('submit', function(e) {
            e.preventDefault();
            
            const submitBtn = document.getElementById('submitBtn');
            const loading = document.getElementById('loading');
            
            // Show loading state
            submitBtn.disabled = true;
            loading.style.display = 'block';
            
            // Simulate analysis delay
            setTimeout(() => {
                analyzeHealthRisk();
                loading.style.display = 'none';
                submitBtn.disabled = false;
                document.getElementById('resultsSection').style.display = 'block';
                document.getElementById('resultsSection').scrollIntoView({ behavior: 'smooth' });
            }, 3000);
        });

        function analyzeHealthRisk() {
            const formData = new FormData(document.getElementById('heartForm'));
            const data = {};
            
            // Collect form data
            for (let [key, value] of formData.entries()) {
                data[key] = value;
            }
            
            // Risk analysis algorithm
            let riskScore = 0;
            let riskFactors = [];
            let recommendations = [];
            
            // Age risk
            const age = parseInt(data.age);
            if (age > 65) {
                riskScore += 3;
                riskFactors.push('Age over 65');
            } else if (age > 45 && data.gender === 'male') {
                riskScore += 2;
                riskFactors.push('Male over 45');
            } else if (age > 55 && data.gender === 'female') {
                riskScore += 2;
                riskFactors.push('Female over 55');
            }
            
            // Heart history
            if (data.heartHistory === 'yes') {
                riskScore += 4;
                riskFactors.push('Previous heart attack history');
            }
            
            // Blood pressure analysis
            if (data.bloodPressure) {
                const bp = data.bloodPressure.split('/');
                const systolic = parseInt(bp[0]);
                const diastolic = parseInt(bp[1]);
                
                if (systolic >= 140 || diastolic >= 90) {
                    riskScore += 3;
                    riskFactors.push('High blood pressure');
                } else if (systolic >= 130 || diastolic >= 80) {
                    riskScore += 1;
                    riskFactors.push('Elevated blood pressure');
                }
            }
            
            // Cholesterol
            if (data.cholesterol && parseInt(data.cholesterol) > 240) {
                riskScore += 2;
                riskFactors.push('High cholesterol');
            }
            
            // Diabetes
            if (data.diabetes !== 'no') {
                riskScore += 2;
                riskFactors.push('Diabetes');
            }
            
            // Smoking
            if (data.smoking === 'current') {
                riskScore += 3;
                riskFactors.push('Current smoker');
            } else if (data.smoking === 'former') {
                riskScore += 1;
                riskFactors.push('Former smoker');
            }
            
            // Symptoms analysis
            if (data.symptoms) {
                const symptoms = data.symptoms.toLowerCase();
                if (symptoms.includes('chest pain') || symptoms.includes('shortness of breath')) {
                    riskScore += 2;
                    riskFactors.push('Concerning symptoms reported');
                }
            }
            
            // Determine risk level and recommendations
            let riskLevel, riskClass, riskDescription;
            
            if (riskScore <= 2) {
                riskLevel = 'Low Risk';
                riskClass = 'risk-low';
                riskDescription = 'Your assessment indicates a low risk for heart attack. Continue maintaining a healthy lifestyle.';
                recommendations = [
                    'Maintain regular physical activity (150 minutes/week)',
                    'Follow a heart-healthy diet rich in fruits, vegetables, and whole grains',
                    'Schedule annual check-ups with your healthcare provider',
                    'Monitor blood pressure and cholesterol regularly',
                    'Avoid smoking and limit alcohol consumption'
                ];
            } else if (riskScore <= 6) {
                riskLevel = 'Moderate Risk';
                riskClass = 'risk-medium';
                riskDescription = 'Your assessment indicates a moderate risk. Consider lifestyle changes and consult your doctor.';
                recommendations = [
                    'Schedule an appointment with a cardiologist within 4-6 weeks',
                    'Consider stress testing or cardiac imaging as recommended',
                    'Implement immediate lifestyle changes (diet and exercise)',
                    'Monitor blood pressure daily if elevated',
                    'Consider medication review with your doctor',
                    'Learn about heart attack warning signs'
                ];
            } else {
                riskLevel = 'High Risk';
                riskClass = 'risk-high';
                riskDescription = 'Your assessment indicates a high risk. Immediate medical consultation is strongly recommended.';
                recommendations = [
                    'URGENT: Schedule immediate consultation with a cardiologist',
                    'Consider comprehensive cardiac evaluation (ECG, stress test, imaging)',
                    'Discuss preventive medications with your doctor',
                    'Implement strict lifestyle modifications immediately',
                    'Learn CPR and heart attack emergency response',
                    'Keep emergency medications as prescribed (e.g., nitroglycerin)',
                    'Inform family members about your risk status'
                ];
            }
            
            // Store results for PDF generation
            analysisResults = {
                personalInfo: data,
                riskScore,
                riskLevel,
                riskClass,
                riskDescription,
                riskFactors,
                recommendations,
                analysisDate: new Date().toLocaleDateString()
            };
            
            // Update UI
            updateResultsUI();
        }
        
        function updateResultsUI() {
            document.getElementById('riskLevel').textContent = analysisResults.riskLevel;
            document.getElementById('riskLevel').className = `risk-level ${analysisResults.riskClass}`;
            document.getElementById('riskDescription').textContent = analysisResults.riskDescription;
            
            const recommendationsList = document.getElementById('recommendationsList');
            recommendationsList.innerHTML = '';
            
            analysisResults.recommendations.forEach(rec => {
                const li = document.createElement('li');
                li.textContent = rec;
                recommendationsList.appendChild(li);
            });
        }
        
        // PDF generation
        document.getElementById('downloadPdf').addEventListener('click', function() {
            generatePDF();
        });
        
        function generatePDF() {
            const { jsPDF } = window.jspdf;
            const doc = new jsPDF();
            
            // Header
            doc.setFillColor(231, 76, 60);
            doc.rect(0, 0, 210, 30, 'F');
            
            doc.setTextColor(255, 255, 255);
            doc.setFontSize(20);
            doc.text('❤️ CardioSafe Health Report', 20, 20);
            
            // Patient Information
            doc.setTextColor(0, 0, 0);
            doc.setFontSize(16);
            doc.text('Patient Information', 20, 50);
            
            doc.setFontSize(12);
            let yPos = 60;
            
            doc.text(`Name: ${analysisResults.personalInfo.name || 'N/A'}`, 20, yPos);
            yPos += 10;
            doc.text(`Age: ${analysisResults.personalInfo.age || 'N/A'}`, 20, yPos);
            yPos += 10;
            doc.text(`Date of Birth: ${analysisResults.personalInfo.dob || 'N/A'}`, 20, yPos);
            yPos += 10;
            doc.text(`Gender: ${analysisResults.personalInfo.gender || 'N/A'}`, 20, yPos);
            yPos += 10;
            doc.text(`Analysis Date: ${analysisResults.analysisDate}`, 20, yPos);
            yPos += 20;
            
            // Risk Assessment
            doc.setFontSize(16);
            doc.text('Risk Assessment', 20, yPos);
            yPos += 10;
            
            doc.setFontSize(14);
            doc.setFont(undefined, 'bold');
            doc.text(`Risk Level: ${analysisResults.riskLevel}`, 20, yPos);
            yPos += 10;
            
            doc.setFont(undefined, 'normal');
            doc.setFontSize(12);
            
            // Split long text into multiple lines
            const splitDescription = doc.splitTextToSize(analysisResults.riskDescription, 170);
            doc.text(splitDescription, 20, yPos);
            yPos += splitDescription.length * 5 + 10;
            
            // Risk Factors
            if (analysisResults.riskFactors.length > 0) {
                doc.setFontSize(14);
                doc.setFont(undefined, 'bold');
                doc.text('Identified Risk Factors:', 20, yPos);
                yPos += 10;
                
                doc.setFont(undefined, 'normal');
                doc.setFontSize(12);
                
                analysisResults.riskFactors.forEach(factor => {
                    doc.text(`• ${factor}`, 25, yPos);
                    yPos += 7;
                });
                yPos += 10;
            }
            
            // Recommendations
            doc.setFontSize(14);
            doc.setFont(undefined, 'bold');
            doc.text('Recommendations:', 20, yPos);
            yPos += 10;
            
            doc.setFont(undefined, 'normal');
            doc.setFontSize(12);
            
            analysisResults.recommendations.forEach(rec => {
                if (yPos > 270) { // Add new page if needed
                    doc.addPage();
                    yPos = 20;
                }
                
                const splitRec = doc.splitTextToSize(`• ${rec}`, 170);
                doc.text(splitRec, 25, yPos);
                yPos += splitRec.length * 5 + 3;
            });
            
            // Footer
            if (yPos > 250) {
                doc.addPage();
                yPos = 20;
            }
            
            yPos += 20;
            doc.setFontSize(10);
            doc.setTextColor(128, 128, 128);
            doc.text('Disclaimer: This assessment is for informational purposes only and should not replace professional medical advice.', 20, yPos);
            yPos += 5;
            doc.text('Please consult with a healthcare provider for proper diagnosis and treatment.', 20, yPos);
            
            // Save PDF
            const fileName = `Heart_Health_Report_${analysisResults.personalInfo.name?.replace(/\s+/g, '_') || 'Patient'}_${new Date().toISOString().split('T')[0]}.pdf`;
            doc.save(fileName);
        }
        
        // Smooth scrolling for navigation
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function (e) {
                e.preventDefault();
                const target = document.querySelector(this.getAttribute('href'));
                if (target) {
                    target.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            });
        });
        
        // Form validation
        document.getElementById('heartForm').addEventListener('input', function(e) {
            if (e.target.name === 'age') {
                const age = parseInt(e.target.value);
                const dob = document.getElementById('dob');
                
                if (age && age > 0) {
                    const birthYear = new Date().getFullYear() - age;
                    const estimatedDob = `${birthYear}-01-01`;
                    if (!dob.value) {
                        dob.value = estimatedDob;
                    }
                }
            }
        });
    