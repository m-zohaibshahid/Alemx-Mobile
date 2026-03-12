import React, { useState, useCallback, useEffect } from "react";
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation, useRoute } from "@react-navigation/native";

import Eye from "assets/svgs/security-icon.svg";
import Users from "assets/svgs/user-group-icon.svg";
import UserCheck from "assets/svgs/user-friend-icon.svg";
import Plus from "assets/svgs/plus.svg";
import ChevronLeft from "assets/svgs/arrow-left.svg";
import { useUpdateStoriesDefaultPrivacy } from "services/privacy/use-privacy-settings";

type ViewOption = "everyone" | "followers" | "close_friends";

interface RouteParams {
  settingId: string;
  title: string;
  currentValue: string;
  onValueChange: (val: string) => void;
}

const RepostStoryScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const params = route.params as RouteParams;

  const [selectedOption, setSelectedOption] = useState<ViewOption>("everyone");
  const [excludedPeople, setExcludedPeople] = useState<string[]>([]);

  const updatePrivacy = useUpdateStoriesDefaultPrivacy();

  // ✅ Sync with API/currentValue whenever it changes
  useEffect(() => {
    if (params.currentValue) {
      setSelectedOption(mapValueToOption(params.currentValue));
    }
  }, [params.currentValue]);

  /** Handles selecting an option with optimistic update + API call */
  const handleSelectOption = useCallback(
    (option: ViewOption) => {
      if (option === selectedOption) return;

      const previousOption = selectedOption;
      setSelectedOption(option);
      params.onValueChange(option);

      // Convert to API expected values
      const apiValueMap: Record<ViewOption, string> = {
        everyone: "EVERYONE",
        followers: "FOLLOWERS",
        close_friends: "CLOSE_FRIENDS",
      };

      updatePrivacy.mutate(
        { stories_repost_privacy_default: apiValueMap[option] },
        {
          onError: () => {
            // Rollback on failure
            setSelectedOption(previousOption);
            params.onValueChange(previousOption);
          },
        }
      );
    },
    [selectedOption, updatePrivacy, params]
  );

  const handleBack = useCallback(() => navigation.goBack(), [navigation]);

  const handleRemovePerson = useCallback((person: string) => {
    setExcludedPeople((prev) => prev.filter((p) => p !== person));
  }, []);

  const handleAddPerson = useCallback(() => {
    const newPerson = "New Person"; // Placeholder for modal or picker
    setExcludedPeople((prev) => [...prev, newPerson]);
  }, []);

  const renderRadioButton = (
    option: ViewOption,
    label: string,
    description?: string,
    icon?: React.ReactNode
  ) => (
    <TouchableOpacity
      style={styles.optionContainer}
      onPress={() => handleSelectOption(option)}
    >
      <View style={styles.optionContent}>
        <View style={styles.iconWrapper}>{icon}</View>
        <View style={styles.optionTextWrapper}>
          <Text style={styles.optionLabel}>{label}</Text>
          {description && <Text style={styles.optionDescription}>{description}</Text>}
        </View>
      </View>
      <View
        style={[
          styles.radioButton,
          selectedOption === option && styles.radioButtonSelected,
        ]}
      >
        {selectedOption === option && <View style={styles.radioButtonInner} />}
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={handleBack} style={styles.backButton}>
            <ChevronLeft size={24} color="#ffffff" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{params.title}</Text>
        </View>

        {/* Who Can Repost Section */}
        <View style={styles.section}>
          {renderRadioButton("everyone", "Everyone", undefined, <Eye size={24} color="#ffffff" />)}
          {renderRadioButton("followers", "Followers", undefined, <Users size={24} color="#ffffff" />)}
          {renderRadioButton("close_friends", "Close friends", "6 people", <UserCheck size={24} color="#ffffff" />)}
        </View>

        {/* Divider */}
        <View style={styles.divider} />

        {/* Don't Show To Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>DON'T SHOW TO</Text>

          <TouchableOpacity style={styles.addPersonButton} onPress={handleAddPerson}>
            <Plus size={24} color="#10b981" />
            <Text style={styles.addPersonText}>Add people</Text>
          </TouchableOpacity>

          {excludedPeople.map((person, index) => (
            <TouchableOpacity
              key={index}
              style={styles.excludedPersonItem}
              onPress={() => handleRemovePerson(person)}
            >
              <Text style={styles.personName}>{person}</Text>
              <Text style={styles.removeText}>Remove</Text>
            </TouchableOpacity>
          ))}
        </View>

        {updatePrivacy.isLoading && (
          <ActivityIndicator size="large" color="#FF6B35" style={{ marginTop: 20 }} />
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

/** Map API value to internal ViewOption type */
function mapValueToOption(value: string): ViewOption {
  switch (value) {
    case "EVERYONE":
      return "everyone";
    case "FOLLOWERS":
      return "followers";
    case "CLOSE_FRIENDS":
      return "close_friends";
    default:
      return "everyone";
  }
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#131420" },
  scrollView: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backButton: { marginRight: 16, padding: 8 },
  headerTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#ffffff",
    fontFamily: "Inter-Medium",
  },
  section: { paddingHorizontal: 16, paddingVertical: 12 },
  optionContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 16,
  },
  optionContent: { flexDirection: "row", alignItems: "center", flex: 1 },
  iconWrapper: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  optionTextWrapper: { flex: 1 },
  optionLabel: { fontSize: 16, fontWeight: "500", color: "#ffffff", marginBottom: 4 },
  optionDescription: { fontSize: 13, color: "#94a3b8" },
  radioButton: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: "#64748b",
    alignItems: "center",
    justifyContent: "center",
  },
  radioButtonSelected: { borderColor: "#ef4444" },
  radioButtonInner: { width: 10, height: 10, borderRadius: 5, backgroundColor: "#ef4444" },
  divider: { height: 1, backgroundColor: "#272b45", marginVertical: 16, marginHorizontal: 16 },
  sectionTitle: { fontSize: 12, fontWeight: "600", color: "#94a3b8", marginBottom: 12, letterSpacing: 0.5 },
  addPersonButton: { flexDirection: "row", alignItems: "center", paddingVertical: 12 },
  addPersonText: { fontSize: 16, color: "#ffffff", marginLeft: 12, fontWeight: "500" },
  excludedPersonItem: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: "#1e293b" },
  personName: { fontSize: 16, color: "#ffffff", fontWeight: "500" },
  removeText: { fontSize: 14, color: "#ef4444", fontWeight: "500" },
});

export default RepostStoryScreen;
