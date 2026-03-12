declare module '@sumsub/react-native-mobilesdk-module' {
  export interface SumsubStatusChangedEvent {
    prevStatus: string;
    newStatus: string;
  }

  export interface SumsubEvent {
    eventType: string;
    payload: Record<string, unknown>;
  }

  export interface SumsubHandlers {
    onStatusChanged?: (event: SumsubStatusChangedEvent) => void;
    onEvent?: (event: SumsubEvent) => void;
  }

  export interface SumsubResult {
    success: boolean;
    status: string;
    errorType?: string;
    errorMsg?: string;
  }

  export interface SumsubApplicantConf {
    email?: string;
    phone?: string;
  }

  export interface SumsubDocumentDefinition {
    idDocType: string;
    country: string;
  }

  export interface SumsubPreferredDocumentDefinitions {
    IDENTITY?: SumsubDocumentDefinition;
    IDENTITY2?: SumsubDocumentDefinition;
    [key: string]: SumsubDocumentDefinition | undefined;
  }

  export interface SumsubSDKInstance {
    withHandlers: (handlers: SumsubHandlers) => SumsubSDKInstance;
    withLocale: (locale: string) => SumsubSDKInstance;
    withDebug: (debug: boolean) => SumsubSDKInstance;
    withAnalyticsEnabled: (enabled: boolean) => SumsubSDKInstance;
    withApplicantConf: (conf: SumsubApplicantConf) => SumsubSDKInstance;
    withPreferredDocumentDefinitions: (definitions: SumsubPreferredDocumentDefinitions) => SumsubSDKInstance;
    withAutoCloseOnApprove: (delay: number) => SumsubSDKInstance;
    withDisableMLKit: (disable: boolean) => SumsubSDKInstance;
    withStrings: (strings: Record<string, string>) => SumsubSDKInstance;
    build: () => SumsubSDK;
  }

  export interface SumsubSDK {
    launch: () => Promise<SumsubResult>;
    dismiss: () => void;
  }

  export interface SNSMobileSDKModule {
    init: (
      accessToken: string,
      tokenExpirationHandler?: () => Promise<string>
    ) => SumsubSDKInstance;
    dismiss: () => void;
  }

  const SNSMobileSDK: SNSMobileSDKModule;
  export default SNSMobileSDK;
}


