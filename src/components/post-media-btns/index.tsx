import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import GalleryIcon from 'assets/svgs/galleryLight.svg';
import FileIcon from 'assets/svgs/file.svg';
import LocationIcon from 'assets/svgs/location.svg';
import { boolean } from 'zod';

const PostMediaBtns = ({
  handlePickImages,
  st,
  isFree,
  handlePressLocation,
  handlePickFile,
  hiddenLoc = false
}: {
  handlePickImages: () => void;
  handlePickFile: (isFree: boolean) => void;
  st?: string;
  isFree: boolean;
  handlePressLocation: () => void;
  hiddenLoc?: boolean;
}) => {
  return (
    <View
      className={`flex flex-row justify-between h-10 items-center bg-blue-3 mx-4 rounded px-4 ${
        st && st
      }`}>
      <TouchableOpacity
        // className="flex flex-row items-center justify-center w-[33%]"
        className={`flex flex-row items-center justify-center ${
          hiddenLoc ? 'w-[50%]' : 'w-[33%]'
        }`}
        onPress={() => handlePickImages()}>
        <GalleryIcon />
        <Text className='text-sm font-inter font-normal text-gray-5 ml-1'>
          Gallery
        </Text>
      </TouchableOpacity>
      <TouchableOpacity
        // className="flex flex-row items-center justify-center w-[33%]"
        className={`flex flex-row items-center justify-center ${
          hiddenLoc ? 'w-[50%]' : 'w-[33%]'
        }`}
        onPress={() => handlePickFile(isFree)}>
        <FileIcon color='#717171' />
        <Text className='text-sm font-inter font-normal text-gray-5 ml-1'>
          File
        </Text>
      </TouchableOpacity>
      {!hiddenLoc && (
        <TouchableOpacity
          // className="flex flex-row items-center justify-center w-[33%]"
          className='flex flex-row items-center justify-center w-[33%]'
          onPress={handlePressLocation}>
          <LocationIcon color='#70727A' />
          <Text className='text-sm font-inter font-normal text-gray-5 ml-1'>
            Location
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

export default PostMediaBtns;
