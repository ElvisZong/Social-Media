package pccit.finalproject.javaclient;

import pccit.finalproject.javaclient.ui.AdminFrame;

import javax.swing.*;

public class Main {

    public static void main(String[] args) {
        SwingUtilities.invokeLater(() -> {
            AdminFrame frame = new AdminFrame();
            frame.setVisible(true);
        });
    }

}
