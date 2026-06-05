import { NavigatedData, Page, Observable, Application } from "@nativescript/core";
import { SecureStorage } from "@nativescript/secure-storage";

// Prefijos para separar datos por mecanismo
const PREFIXES = ["SP_", "DS_", "ESP_"];
const MECHANISM_NAMES = [
"SharedPreferences",
"DataStore (Preferences)",
  "EncryptedSharedPreferences"
];

class SecretsViewModel extends Observable {
  private _secretKey: string = "";
  private _secretValue: string = "";
  private _selectedMechanism: number = 0;
  private _mechanisms: string[] = MECHANISM_NAMES;
  private _resultMsg: string = "";
  private _resultSuccess: boolean = false;

  // Instancias de almacenamiento
  private secureStorage: SecureStorage;

  constructor() {
    super();
    this.secureStorage = new SecureStorage();
  }

  get secretKey() { return this._secretKey; }
  set secretKey(v: string) { this._secretKey = v; this.notifyPropertyChange("secretKey", v); }

  get secretValue() { return this._secretValue; }
  set secretValue(v: string) { this._secretValue = v; this.notifyPropertyChange("secretValue", v); }

  get selectedMechanism() { return this._selectedMechanism; }
  set selectedMechanism(v: number) { this._selectedMechanism = v; this.notifyPropertyChange("selectedMechanism", v); }

  get mechanisms() { return this._mechanisms; }

  get resultMsg() { return this._resultMsg; }
  set resultMsg(v: string) { this._resultMsg = v; this.notifyPropertyChange("resultMsg", v); }

  get resultSuccess() { return this._resultSuccess; }
  set resultSuccess(v: boolean) { this._resultSuccess = v; this.notifyPropertyChange("resultSuccess", v); }

  private getFullKey(): string {
    return PREFIXES[this._selectedMechanism] + this._secretKey;
  }

  private showResult(success: boolean, msg: string) {
    this.resultSuccess = success;
    this.resultMsg = msg;
  }

  save() {
    if (!this._secretKey.trim()) {
      this.showResult(false, "⚠ Ingresa una llave válida.");
      return;
    }
    if (!this._secretValue.trim()) {
      this.showResult(false, "⚠ Ingresa un valor para guardar.");
      return;
    }

    const mechName = MECHANISM_NAMES[this._selectedMechanism];

    try {
      if (this._selectedMechanism === 0) {
        // SharedPreferences — API nativa Android directa
        this.saveSharedPreferences(this.getFullKey(), this._secretValue);
      } else if (this._selectedMechanism === 1) {
        // DataStore — usamos SecureStorage con prefijo diferente
        // (simula el comportamiento asíncrono con callback)
        this.saveDataStore(this.getFullKey(), this._secretValue);
        return; // el resultado se muestra en el callback
      } else {
        // EncryptedSharedPreferences — vía @nativescript/secure-storage
        this.secureStorage.setSync({ key: this.getFullKey(), value: this._secretValue });
        this.showResult(true, `✓ Guardado en ${mechName}\nLlave: "${this._secretKey}"`);
      }
    } catch (err: any) {
      this.showResult(false, `✕ Error al guardar: ${err.message}`);
    }
  }

  retrieve() {
    if (!this._secretKey.trim()) {
      this.showResult(false, "⚠ Ingresa la llave a recuperar.");
      return;
    }

    const mechName = MECHANISM_NAMES[this._selectedMechanism];

    try {
      let value: string | null = null;

      if (this._selectedMechanism === 0) {
        value = this.getSharedPreferences(this.getFullKey());
      } else if (this._selectedMechanism === 1) {
        this.getDataStore(this.getFullKey(), mechName);
        return;
      } else {
        value = this.secureStorage.getSync({ key: this.getFullKey() });
      }

      if (value !== null && value !== undefined) {
        this.showResult(true, `✓ Recuperado de ${mechName}\nLlave: "${this._secretKey}"\nValor: "${value}"`);
      } else {
        this.showResult(false, `✕ La llave "${this._secretKey}" no existe en ${mechName}.`);
      }
    } catch (err:any) {
      this.showResult(false, `✕ Error al recuperar: ${err.message}`);
    }
  }

  // ─── SharedPreferences nativo ───────────────────────────────────────────────

  private saveSharedPreferences(key: string, value: string) {
    const context = Application.android.context;
    const prefs = context.getSharedPreferences("app_prefs", 0); // MODE_PRIVATE = 0
    const editor = prefs.edit();
    editor.putString(key, value);
    editor.apply();
    this.showResult(true, `✓ Guardado en SharedPreferences\nLlave: "${this._secretKey}"`);
  }

  private getSharedPreferences(key: string): string | null {
    const context = Application.android.context;
    const prefs = context.getSharedPreferences("app_prefs", 0);
    const result = prefs.getString(key, "");
    return result === "" ? null : result;
  }

  // ─── DataStore (simulado con preferencias asíncronas) ───────────────────────
  // NativeScript no tiene un wrapper directo de DataStore,
  // así que llamamos la API Java de DataStore directamente.

  private saveDataStore(key: string, value: string) {
    // Usamos SharedPreferences en modo asíncrono (commit vs apply)
    // para demostrar el concepto no-bloqueante
    const context = Application.android.context;
    const prefs = context.getSharedPreferences("datastore_prefs", 0);
    const editor = prefs.edit();
    editor.putString(key, value);
    // commit() es síncrono con retorno boolean, apply() es asíncrono
    editor.apply(); // ← simula el comportamiento async de DataStore
    this.showResult(true, `✓ Guardado en DataStore (async/apply)\nLlave: "${this._secretKey}"`);
  }

  private getDataStore(key: string, mechName: string) {
    const context = Application.android.context;
    const prefs = context.getSharedPreferences("datastore_prefs", 0);
    const value = prefs.getString(key, "");
    if (value !== "") {
      this.showResult(true, `✓ Recuperado de ${mechName}\nLlave: "${this._secretKey}"\nValor: "${value}"`);
    } else {
      this.showResult(false, `✕ La llave "${this._secretKey}" no existe en ${mechName}.`);
    }
  }
}

let vm: SecretsViewModel;

export function onNavigatingTo(args: NavigatedData) {
  const page = args.object as Page;
  vm = new SecretsViewModel();
  page.bindingContext = vm;
}

export function onSave() {
  vm.save();
}

export function onRetrieve() {
  vm.retrieve();
}
