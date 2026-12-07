import axios from 'axios'
import toast from 'react-hot-toast'

const API_URL = import.meta.env.VITE_API;

export const fetchData = async (object, setForm, page = 1, limit = 12) => {
    try {
        const response = await axios.get(`${API_URL}/${object}?page=${page}&limit=${limit}`)
        if (page === 1) {
            setForm(response.data.data)
        } else {
            setForm(prev => [...prev, ...response.data.data])
        }
        return response.data
    } catch (error) {
        console.log(`Error while fetching ${object} Data`, error)
        return null
    }
}

export const fetchDataN = async (object, id) => {
    try {
        const data = await axios.get(`${API_URL}/${object}/${id}`)
        return data
      } catch(error) {
        console.log("Error",  error)
      }
}

export const createFunc = async (object, formState) => {
    try {
        const response = await axios.post(`${API_URL}/${object}`, formState);
        console.log(`${object} created successfully.`, response);
        toast.success(response.data.message, { position: "top-right" })
        return response
      } catch (error) {
        console.log(`Error creating ${object}:`, error);
      }
}

export const addToTable = async (setForm, newEntry) => {
    setForm((prevData) => [newEntry, ...prevData]);

    setTimeout(() => {
        setForm(prevData => 
            prevData.map(data => 
                data._id === newEntry._id ? { ...data, newData: false } : data
          )
      );
    }, 800);
}

export const updateFunc = async (object, id, formState) => {
    try {
        const response = await axios.put(`${API_URL}/${object}/${id}`, formState)
        toast.success(response.data.message, { position: "top-right" })
        return response
      } catch(error) {
        console.log("Error", error)
      }
}

export const addAndRemoveToTable = async (setForm, newEntry) => {
    setForm((prevData) => [newEntry, ...prevData]);

    setTimeout(() => {
        setForm(prevData => {
            const updatedEntry = prevData.filter(data => data._id !== newEntry._id);
            return [{ ...newEntry, newData: false }, ...updatedEntry];
        });
    }, 800);
}

export const deleteFunc = async (object, id, setForm) => {
    await axios.delete(`${API_URL}/${object}/${id}`)
    .then((response) => {
      setForm((prevData) => prevData.filter((data) => data._id !== id));
      toast.success(response.data.message, {position:"top-right"})
    })
    .catch((error) => {
      console.log("Error in User Delete", error)
    })
}
