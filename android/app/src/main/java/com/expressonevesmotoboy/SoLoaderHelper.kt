package com.expressonevesmotoboy

import android.content.Context
import com.facebook.react.soloader.OpenSourceMergedSoMapping
import com.facebook.soloader.SoLoader

object SoLoaderHelper {
    /**
     * Inicializa o SoLoader com o mapeamento correto para a Nova Arquitetura do React Native.
     * Isso é necessário para carregar bibliotecas nativas como libreact_featureflagsjni.so
     * quando a Nova Arquitetura está habilitada.
     */
    @JvmStatic
    fun init(context: Context) {
        SoLoader.init(context, OpenSourceMergedSoMapping)
    }
}

