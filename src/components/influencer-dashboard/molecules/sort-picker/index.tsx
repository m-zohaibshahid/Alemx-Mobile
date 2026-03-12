import { COLORS } from 'lib/colors';
import React from 'react';
import { StyleSheet } from 'react-native';
import { View } from 'react-native';
import { Dropdown } from 'react-native-element-dropdown';

export interface DropdownItem {
    label: string;
    value: string | number;
}

interface InfluencerDropdownProps {
    data: DropdownItem[];
    value: string | number | null;
    onChange: (value: string | number) => void;
    placeholder?: string;
}


function InfluencerDropdown({
    data = [],
    placeholder = "Select option",
    value,
    onChange
}: InfluencerDropdownProps) {

    return (
        <View>
            <Dropdown
                data={data}
                placeholder={placeholder}
                labelField="label"
                valueField="value"
                value={value}
                onChange={item => onChange(item.value)}
                style={styles.container}
                placeholderStyle={styles.placeholderText}
                containerStyle={styles.containerStyle}
                iconStyle={styles.iconStyle}
                itemContainerStyle={styles.itemContainerStyle}
                activeColor="#1f1f2e"
                selectedTextStyle={styles.selectedTextStyle}
                itemTextStyle={styles.itemTextStyle}
            />
        </View>
    );
};

export default InfluencerDropdown;

const styles = StyleSheet.create({
    container: {
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.05)',
        borderRadius: 12,
        paddingHorizontal: 10,
        paddingVertical: 10,
        backgroundColor: COLORS.searchInputBg,
    },
    placeholderText: {
        fontSize: 18,
        color: 'rgba(255, 255, 255, 0.60)',
    },
    containerStyle: {
        backgroundColor: '#131420',
        borderWidth: 0,
        marginTop: 6,
    },
    iconStyle: {
        width: 28,
        height: 18,
        tintColor: 'rgba(255, 255, 255, 0.60)',
    },
    selectedTextStyle: {
        color: 'rgba(255, 255, 255, 0.60)',
        fontWeight: '600',
    },
    itemTextStyle: {
        color: 'rgba(255, 255, 255, 0.60)',
        fontSize: 16,
    },
    itemContainerStyle: {
        backgroundColor: COLORS.searchInputBg,
        borderRadius: 14,
        marginVertical: 2,
    },

})