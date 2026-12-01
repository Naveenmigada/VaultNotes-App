import axios from 'axios';

// IMPORTANT: If testing on a physical phone using Expo Go, replace 'localhost' 
// with your computer's local Wi-Fi IP address (e.g., 'http://192.168.1.50:5000')
// If testing on an Android Emulator, use 'http://10.0.2.2:5000'
const AUTH_BASE_URL = 'http://192.168.1.8:5000/api/auth';

export const sendOtpApi = async (email) => {
  try {
    const response = await axios.post(`${AUTH_BASE_URL}/send-otp`, { email });
    return response.data;
  } catch (error) {
    throw error.response?.data || { error: 'Failed to connect to server' };
  }
};

export const verifyOtpApi = async (email, otp) => {
  try {
    const response = await axios.post(`${AUTH_BASE_URL}/verify-otp`, { email, otp });
    return response.data; // Returns { message, token, user }
  } catch (error) {
    throw error.response?.data || { error: 'Failed to verify OTP' };
  }
};

const NOTES_BASE_URL='http://192.168.1.8:5000/api/notes';

export const fetchNotesApi=async(token)=>{
    try{
        const response =await axios.get(NOTES_BASE_URL,{
            headers:{Authorization:`Bearer ${token}`},
        });
        return response.data.notes;
    }catch (error){
        console.log('FETCH NOTES ERROR:', error.response?.data || error.message);
        throw error.response?.data || {error: 'failed to load notes'};
    }
};

export const createNoteApi=async(noteData,token)=>{
    try{
        console.log('Attempting to save note to:', NOTES_BASE_URL);
        const response=await axios.post(NOTES_BASE_URL,noteData,{
            headers:{Authorization:`Bearer ${token}`},
        });
        return response.data.note;
    }catch(error){
        console.log('FULL AXIOS ERROR:', error.response?.data || error.message);
        throw error.response?.data || {error: 'failed to save notes'};
    }
}

export const deleteNoteApi=async(id,token)=>{
    try{
        const response =await axios.delete(`${NOTES_BASE_URL}/${id}`,{
            headers:{Authorization:`Bearer ${token}`},
        });
        return response.data;
    }catch(error){
    throw error.response?.data || { error: 'failed to delete note' };
    }
};

export const updateNoteApi = async (id, noteData, token) => {
  try {
    const response = await axios.put(`${NOTES_BASE_URL}/${id}`, noteData, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return response.data.note;
  } catch (error) {
    throw error.response?.data || { error: 'failed to update note' };
  }
};


export const generateNoteSummaryApi = async (noteId, token) => {
  try {
    const response = await axios.post(
      `${NOTES_BASE_URL}/${noteId}/summary`,
      {},
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        timeout: 120000,
      }
    );

    return response.data;
  } catch (error) {
    console.log(
      'GENERATE SUMMARY ERROR:',
      error.response?.data || error.message
    );

    throw (
      error.response?.data || {
        error: 'Failed to generate note summary',
      }
    );
  }
};
