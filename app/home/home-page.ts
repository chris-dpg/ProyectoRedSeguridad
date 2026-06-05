import { EventData, Frame } from "@nativescript/core";

export function goToRest(args: EventData) {
  Frame.topmost().navigate({
    moduleName: "rest/rest-page",
    animated: true
  });
}

export function goToSecrets(args: EventData) {
  Frame.topmost().navigate({
    moduleName: "secrets/secrets-page",
    animated: true
  });
}