import { Dimensions } from 'react-native';

export const deviceHeight = Math.max(Dimensions.get('window').height, Dimensions.get('screen').height);
