import client from 'lib/utils/client';
import { UserConfig } from 'services/user/config';
import { Asset } from 'react-native-image-picker';

export async function reportUser(formData: FormData) {
    console.log("Sending FormData to API");
    
    // return await client.post(`${UserConfig.reportUser}`, formData, {
    //     headers: {
    //         'Content-Type': 'multipart/form-data',
    //     },
    // }).then(res => res.data);
    try {
        const res = await client.post(`${UserConfig.reportUser}`, formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return res.data;
    }catch(error){
        console.log('Error:', error);
    }

    
}
