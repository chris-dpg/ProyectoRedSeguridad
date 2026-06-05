import { NavigatedData, Page, Observable } from "@nativescript/core";
import { Http } from "@nativescript/core";

// Modelo de datos reactivo
class RestViewModel extends Observable {
private _postId: string = "1";
private _postTitle: string = "";
private _postBody: string = "";
private _isLoading: boolean = false;
private _hasPost: boolean = false;
private _errorMsg: string = "";
private _putStatus: string = "";
private _putSuccess: boolean = false;
private _currentId: number = 0;

get postId() { return this._postId; }
  set postId(val: string) { this._postId = val; this.notifyPropertyChange("postId", val); }

  get postTitle() { return this._postTitle; }
  set postTitle(val: string) { this._postTitle = val; this.notifyPropertyChange("postTitle", val); }

  get postBody() { return this._postBody; }
  set postBody(val: string) { this._postBody = val; this.notifyPropertyChange("postBody", val); }

  get isLoading() { return this._isLoading; }
  set isLoading(val: boolean) {
    this._isLoading = val;
    this.notifyPropertyChange("isLoading", val);
  }

  get hasPost() { return this._hasPost; }
  set hasPost(val: boolean) { this._hasPost = val; this.notifyPropertyChange("hasPost", val); }

  get errorMsg() { return this._errorMsg; }
  set errorMsg(val: string) { this._errorMsg = val; this.notifyPropertyChange("errorMsg", val); }

  get putStatus() { return this._putStatus; }
  set putStatus(val: string) { this._putStatus = val; this.notifyPropertyChange("putStatus", val); }

  get putSuccess() { return this._putSuccess; }
  set putSuccess(val: boolean) { this._putSuccess = val; this.notifyPropertyChange("putSuccess", val); }

  get currentId() { return this._currentId; }
  set currentId(val: number) { this._currentId = val; }

  async fetchPost() {
    const id = parseInt(this.postId);
    if (isNaN(id) || id < 1 || id > 100) {
      this.errorMsg = "⚠ Ingresa un ID válido entre 1 y 100.";
      return;
    }

    this.isLoading = true;
    this.errorMsg = "";
    this.putStatus = "";
    this.hasPost = false;

    try {
      const response = await Http.getJSON<any>(
        `https://jsonplaceholder.typicode.com/posts/${id}`
      );
      this.currentId = response.id;
      this.postTitle = response.title;
      this.postBody = response.body;
      this.hasPost = true;
    } catch (err) {
      this.errorMsg = `✕ Error al consultar: ${(err as any)?.message || "Sin conexión"}`;
    } finally {
      this.isLoading = false;
    }
  }

  async updatePost() {
    this.isLoading = true;
    this.putStatus = "";

    try {
      const response = await Http.request({
        url: `https://jsonplaceholder.typicode.com/posts/${this.currentId}`,
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        content: JSON.stringify({
          id: this.currentId,
          title: this.postTitle,
          body: this.postBody,
          userId: 1
        })
      });

      if (response.statusCode === 200) {
        this.putSuccess = true;
        this.putStatus = `✓ 200 OK — Post #${this.currentId} actualizado correctamente.`;
      } else {
        this.putSuccess = false;
        this.putStatus = `✕ Error ${response.statusCode} — No se pudo actualizar.`;
      }
    } catch (err) {
      this.putSuccess = false;
      this.errorMsg = `✕ Error al consultar: ${(err as any)?.message || "Sin conexión"}`;
    } finally {
      this.isLoading = false;
    }
  }
}

let viewModel: RestViewModel;

export function onNavigatingTo(args: NavigatedData) {
  const page = args.object as Page;
  viewModel = new RestViewModel();
  page.bindingContext = viewModel;
}

export function onGet() {
  viewModel.fetchPost();
}

export function onPut() {
  viewModel.updatePost();
}
