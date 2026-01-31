// API Base URL (change this if your backend runs on different port)
const API_URL = 'http://localhost:5000/api';

// DOM Elements
const loadingDiv = document.getElementById('loading');
const labContent = document.getElementById('lab-content');
const labTitle = document.getElementById('lab-title');
const labDescription = document.getElementById('lab-description');
const instructionsList = document.getElementById('instructions-list');
const requirementsList = document.getElementById('requirements-list');
const submissionForm = document.getElementById('submission-form');
const submitBtn = document.getElementById('submit-btn');
const successMessage = document.getElementById('success-message');
const errorMessage = document.getElementById('error-message');

// Fetch and Display Lab Details
async function loadLabDetails() {
    try {
        const response = await fetch(`${API_URL}/lab`);
        const labData = await response.json();

        // Hide loading, show content
        loadingDiv.style.display = 'none';
        labContent.style.display = 'block';

        // Populate lab details
        labTitle.textContent = labData.title;
        labDescription.textContent = labData.description;

        // Populate instructions
        instructionsList.innerHTML = '';
        labData.instructions.forEach(instruction => {
            const li = document.createElement('li');
            li.textContent = instruction;
            instructionsList.appendChild(li);
        });

        // Populate requirements
        requirementsList.innerHTML = '';
        labData.requirements.forEach(requirement => {
            const li = document.createElement('li');
            li.textContent = requirement;
            requirementsList.appendChild(li);
        });

    } catch (error) {
        loadingDiv.textContent = 'Error loading lab details. Make sure backend is running.';
        console.error('Error:', error);
    }
}

// Handle Form Submission
submissionForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    // Hide previous messages
    successMessage.style.display = 'none';
    errorMessage.style.display = 'none';

    // Disable submit button
    submitBtn.disabled = true;
    submitBtn.textContent = 'Submitting...';

    // Get form data
    const formData = {
        studentName: document.getElementById('studentName').value.trim(),
        email: document.getElementById('email').value.trim(),
        submissionType: document.getElementById('submissionType').value,
        content: document.getElementById('content').value.trim()
    };

    try {
        const response = await fetch(`${API_URL}/submit`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(formData)
        });

        const result = await response.json();

        if (result.success) {
            // Show success message
            successMessage.style.display = 'block';
            
            // Hide form
            submissionForm.style.display = 'none';
            
            // Scroll to success message
            successMessage.scrollIntoView({ behavior: 'smooth' });
        } else {
            // Show error message
            errorMessage.textContent = result.message || 'Submission failed. Please try again.';
            errorMessage.style.display = 'block';
        }

    } catch (error) {
        // Show error message
        errorMessage.textContent = 'Network error. Make sure backend is running on port 5000.';
        errorMessage.style.display = 'block';
        console.error('Error:', error);
    } finally {
        // Re-enable submit button
        submitBtn.disabled = false;
        submitBtn.textContent = 'Submit Lab Work';
    }
});

// Load lab details when page loads
document.addEventListener('DOMContentLoaded', loadLabDetails);
