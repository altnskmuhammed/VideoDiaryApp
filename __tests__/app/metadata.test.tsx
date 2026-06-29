const mockPush = jest.fn();
const mockReplace = jest.fn();

jest.mock("expo-router", () => ({
  useRouter: jest.fn(() => ({
    push: mockPush,
    replace: mockReplace,
    back: jest.fn(),
  })),
  useLocalSearchParams: jest.fn(() => ({ uri: "file:///trimmed/video.mp4" })),
}));

jest.mock("uuid", () => ({
  v4: jest.fn(() => "test-uuid-1234"),
}));

jest.mock("react-native-get-random-values", () => ({}));

jest.mock("@react-native-async-storage/async-storage", () => ({
  __esModule: true,
  default: {
    getItem: jest.fn(() => Promise.resolve(null)),
    setItem: jest.fn(() => Promise.resolve()),
    removeItem: jest.fn(() => Promise.resolve()),
    clear: jest.fn(() => Promise.resolve()),
  },
}));

import React from "react";
import { render, fireEvent, waitFor } from "@testing-library/react-native";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Alert } from "react-native";
import MetadataStep from "../../app/crop/metadata";

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });
  return ({ children }: { children: React.ReactNode }) =>
    React.createElement(QueryClientProvider, { client: queryClient }, children);
}

beforeEach(() => {
  jest.clearAllMocks();
  jest.spyOn(Alert, "alert").mockImplementation(() => {});
});

describe("MetadataStep (app/crop/metadata.tsx)", () => {
  it("renders title and input fields", () => {
    const { getByText, getByPlaceholderText } = render(
      React.createElement(MetadataStep),
      { wrapper: createWrapper() }
    );

    expect(getByText("Metadata & Crop")).toBeTruthy();
    expect(getByPlaceholderText("Name")).toBeTruthy();
    expect(getByPlaceholderText("Description")).toBeTruthy();
  });

  it("renders Save Metadata button", () => {
    const { getByText } = render(React.createElement(MetadataStep), {
      wrapper: createWrapper(),
    });

    expect(getByText("Save Metadata")).toBeTruthy();
  });

  it("updates name input when typing", () => {
    const { getByPlaceholderText } = render(
      React.createElement(MetadataStep),
      { wrapper: createWrapper() }
    );

    const nameInput = getByPlaceholderText("Name");
    fireEvent.changeText(nameInput, "My Vacation Video");
    expect(nameInput.props.value).toBe("My Vacation Video");
  });

  it("updates description input when typing", () => {
    const { getByPlaceholderText } = render(
      React.createElement(MetadataStep),
      { wrapper: createWrapper() }
    );

    const descInput = getByPlaceholderText("Description");
    fireEvent.changeText(descInput, "A fun day at the beach");
    expect(descInput.props.value).toBe("A fun day at the beach");
  });

  it("saves video with provided name and description", async () => {
    (AsyncStorage.getItem as jest.Mock).mockResolvedValue(null);
    (AsyncStorage.setItem as jest.Mock).mockResolvedValue(undefined);

    const { getByPlaceholderText, getByText } = render(
      React.createElement(MetadataStep),
      { wrapper: createWrapper() }
    );

    fireEvent.changeText(getByPlaceholderText("Name"), "Beach Video");
    fireEvent.changeText(
      getByPlaceholderText("Description"),
      "Day at the beach"
    );
    fireEvent.press(getByText("Save Metadata"));

    await waitFor(() => {
      expect(AsyncStorage.setItem).toHaveBeenCalledWith(
        "videos",
        expect.stringContaining("Beach Video")
      );
    });
  });

  it("uses 'Untitled Video' when name is empty", async () => {
    (AsyncStorage.getItem as jest.Mock).mockResolvedValue(null);
    (AsyncStorage.setItem as jest.Mock).mockResolvedValue(undefined);

    const { getByText } = render(React.createElement(MetadataStep), {
      wrapper: createWrapper(),
    });

    fireEvent.press(getByText("Save Metadata"));

    await waitFor(() => {
      expect(AsyncStorage.setItem).toHaveBeenCalledWith(
        "videos",
        expect.stringContaining("Untitled Video")
      );
    });
  });

  it("appends new video to existing list", async () => {
    const existing = [
      {
        id: "old-1",
        name: "Old Video",
        description: "",
        fileUri: "file:///old.mp4",
        createdAt: "2024-01-01T00:00:00.000Z",
      },
    ];
    (AsyncStorage.getItem as jest.Mock).mockResolvedValue(
      JSON.stringify(existing)
    );
    (AsyncStorage.setItem as jest.Mock).mockResolvedValue(undefined);

    const { getByPlaceholderText, getByText } = render(
      React.createElement(MetadataStep),
      { wrapper: createWrapper() }
    );

    fireEvent.changeText(getByPlaceholderText("Name"), "New Video");
    fireEvent.press(getByText("Save Metadata"));

    await waitFor(() => {
      const call = (AsyncStorage.setItem as jest.Mock).mock.calls[0];
      const saved = JSON.parse(call[1]);
      expect(saved).toHaveLength(2);
      expect(saved[0].name).toBe("Old Video");
      expect(saved[1].name).toBe("New Video");
    });
  });

  it("generates uuid for new video", async () => {
    (AsyncStorage.getItem as jest.Mock).mockResolvedValue(null);
    (AsyncStorage.setItem as jest.Mock).mockResolvedValue(undefined);

    const { getByText } = render(React.createElement(MetadataStep), {
      wrapper: createWrapper(),
    });

    fireEvent.press(getByText("Save Metadata"));

    await waitFor(() => {
      const call = (AsyncStorage.setItem as jest.Mock).mock.calls[0];
      const saved = JSON.parse(call[1]);
      expect(saved[0].id).toBe("test-uuid-1234");
    });
  });

  it("includes fileUri from route params", async () => {
    (AsyncStorage.getItem as jest.Mock).mockResolvedValue(null);
    (AsyncStorage.setItem as jest.Mock).mockResolvedValue(undefined);

    const { getByText } = render(React.createElement(MetadataStep), {
      wrapper: createWrapper(),
    });

    fireEvent.press(getByText("Save Metadata"));

    await waitFor(() => {
      const call = (AsyncStorage.setItem as jest.Mock).mock.calls[0];
      const saved = JSON.parse(call[1]);
      expect(saved[0].fileUri).toBe("file:///trimmed/video.mp4");
    });
  });

  it("includes createdAt timestamp", async () => {
    (AsyncStorage.getItem as jest.Mock).mockResolvedValue(null);
    (AsyncStorage.setItem as jest.Mock).mockResolvedValue(undefined);

    const { getByText } = render(React.createElement(MetadataStep), {
      wrapper: createWrapper(),
    });

    fireEvent.press(getByText("Save Metadata"));

    await waitFor(() => {
      const call = (AsyncStorage.setItem as jest.Mock).mock.calls[0];
      const saved = JSON.parse(call[1]);
      expect(saved[0].createdAt).toBeDefined();
      expect(new Date(saved[0].createdAt).toISOString()).toBe(
        saved[0].createdAt
      );
    });
  });

  it("shows alert and navigates home on success", async () => {
    (AsyncStorage.getItem as jest.Mock).mockResolvedValue(null);
    (AsyncStorage.setItem as jest.Mock).mockResolvedValue(undefined);

    const { getByText } = render(React.createElement(MetadataStep), {
      wrapper: createWrapper(),
    });

    fireEvent.press(getByText("Save Metadata"));

    await waitFor(() => {
      expect(Alert.alert).toHaveBeenCalledWith("Saved", "Video added to list!");
      expect(mockReplace).toHaveBeenCalledWith("/");
    });
  });
});
