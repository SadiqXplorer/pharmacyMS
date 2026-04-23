const API_BASE_URL = 'http://localhost:8081/api/medicines';

class ApiService {
    static async getAllMedicines() {
        try {
            const response = await fetch(API_BASE_URL);
            if (!response.ok) throw new Error('Network response was not ok');
            return await response.json();
        } catch (error) {
            console.error('Error fetching medicines:', error);
            return [];
        }
    }

    static async getMedicineById(id) {
        try {
            const response = await fetch(`${API_BASE_URL}/${id}`);
            if (!response.ok) throw new Error('Network response was not ok');
            return await response.json();
        } catch (error) {
            console.error(`Error fetching medicine ${id}:`, error);
            return null;
        }
    }

    static async createMedicine(medicine) {
        try {
            const response = await fetch(API_BASE_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(medicine)
            });
            if (!response.ok) throw new Error('Failed to create medicine');
            return await response.json();
        } catch (error) {
            console.error('Error creating medicine:', error);
            throw error;
        }
    }

    static async updateMedicine(id, medicine) {
        try {
            const response = await fetch(`${API_BASE_URL}/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(medicine)
            });
            if (!response.ok) throw new Error('Failed to update medicine');
            return await response.json();
        } catch (error) {
            console.error(`Error updating medicine ${id}:`, error);
            throw error;
        }
    }

    static async deleteMedicine(id) {
        try {
            const response = await fetch(`${API_BASE_URL}/${id}`, {
                method: 'DELETE'
            });
            if (!response.ok) throw new Error('Failed to delete medicine');
            return true;
        } catch (error) {
            console.error(`Error deleting medicine ${id}:`, error);
            throw error;
        }
    }
}
