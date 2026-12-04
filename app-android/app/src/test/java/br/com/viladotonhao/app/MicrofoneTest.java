package br.com.viladotonhao.app;
import static org.junit.Assert.*;
import android.net.Uri;
import android.webkit.PermissionRequest;
import android.webkit.WebChromeClient;
import android.webkit.WebView;
import org.junit.Test;
import org.junit.runner.RunWith;
import org.robolectric.Robolectric;
import org.robolectric.RobolectricTestRunner;
import org.robolectric.Shadows;
import org.robolectric.annotation.Config;
import org.robolectric.shadows.ShadowActivity;
import org.robolectric.shadows.ShadowLooper;

/** Rádio de voz: o jogo pede o microfone, o app pergunta ao Android e repassa a resposta. */
@RunWith(RobolectricTestRunner.class)
@Config(sdk = 34)
public class MicrofoneTest {
    static class Pedido extends PermissionRequest {
        final Uri origem; final String[] rec; Boolean ok = null;
        Pedido(String origem, String... rec) { this.origem = Uri.parse(origem); this.rec = rec; }
        @Override public Uri getOrigin() { return origem; }
        @Override public String[] getResources() { return rec; }
        @Override public void grant(String[] r) { ok = true; }
        @Override public void deny() { ok = false; }
    }
    private MainActivity abre() { return Robolectric.buildActivity(MainActivity.class).setup().get(); }
    private WebChromeClient chrome(MainActivity a) {
        WebView w = (WebView) ((android.view.ViewGroup) a.findViewById(android.R.id.content)).getChildAt(0);
        return Shadows.shadowOf(w).getWebChromeClient();
    }

    @Test public void perguntaAoAndroidEPermite() {
        MainActivity a = abre();
        Pedido p = new Pedido("https://viladotonhao.com.br/", PermissionRequest.RESOURCE_AUDIO_CAPTURE);
        chrome(a).onPermissionRequest(p); ShadowLooper.idleMainLooper();
        ShadowActivity sa = Shadows.shadowOf(a);
        ShadowActivity.PermissionsRequest pr = sa.getLastRequestedPermission();
        assertNotNull("o app não perguntou ao Android", pr);
        assertEquals(android.Manifest.permission.RECORD_AUDIO, pr.requestedPermissions[0]);
        assertNull(p.ok);
        a.onRequestPermissionsResult(pr.requestCode, pr.requestedPermissions, new int[]{android.content.pm.PackageManager.PERMISSION_GRANTED});
        assertEquals(Boolean.TRUE, p.ok);
    }

    @Test public void recusouNoAndroid() {
        MainActivity a = abre();
        Pedido p = new Pedido("https://viladotonhao.com.br/", PermissionRequest.RESOURCE_AUDIO_CAPTURE);
        chrome(a).onPermissionRequest(p); ShadowLooper.idleMainLooper();
        ShadowActivity.PermissionsRequest pr = Shadows.shadowOf(a).getLastRequestedPermission();
        a.onRequestPermissionsResult(pr.requestCode, pr.requestedPermissions, new int[]{android.content.pm.PackageManager.PERMISSION_DENIED});
        assertEquals(Boolean.FALSE, p.ok);
    }

    @Test public void jaLiberadoNaoPerguntaDeNovo() {
        MainActivity a = abre();
        Shadows.shadowOf(a.getApplication()).grantPermissions(android.Manifest.permission.RECORD_AUDIO);
        Pedido p = new Pedido("https://viladotonhao.com.br/", PermissionRequest.RESOURCE_AUDIO_CAPTURE);
        chrome(a).onPermissionRequest(p); ShadowLooper.idleMainLooper();
        assertEquals(Boolean.TRUE, p.ok);
    }

    @Test public void outroSiteOuCameraNega() {
        MainActivity a = abre();
        Pedido p1 = new Pedido("https://outro-site.com/", PermissionRequest.RESOURCE_AUDIO_CAPTURE);
        Pedido p2 = new Pedido("https://viladotonhao.com.br/", PermissionRequest.RESOURCE_VIDEO_CAPTURE);
        chrome(a).onPermissionRequest(p1); chrome(a).onPermissionRequest(p2); ShadowLooper.idleMainLooper();
        assertEquals(Boolean.FALSE, p1.ok); assertEquals(Boolean.FALSE, p2.ok);
    }
}
