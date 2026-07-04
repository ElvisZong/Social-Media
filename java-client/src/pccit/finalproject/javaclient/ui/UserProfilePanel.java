package pccit.finalproject.javaclient.ui;

import pccit.finalproject.javaclient.model.User;
import pccit.finalproject.javaclient.model.UsersState;
import pccit.finalproject.javaclient.model.UsersStateListener;
import pccit.finalproject.javaclient.service.ApiClient;

import javax.imageio.ImageIO;
import javax.swing.*;
import java.awt.*;
import java.awt.image.BufferedImage;
import java.io.ByteArrayInputStream;

public class UserProfilePanel extends JPanel implements UsersStateListener {

    private static final int THUMBNAIL_SIZE = 100;

    // UI Components
    private final JLabel usernameLabel;
    private final JLabel avatarLabel;
    private final JLabel loadingLabel;

    // Services
    private final ApiClient apiClient;

    private SwingWorker<ImageIcon, Void> currentImageLoader;

    public UserProfilePanel(UsersState usersState, ApiClient apiClient) {
        usersState.addListener(this);
        // States
        this.apiClient = apiClient;

        setBorder(BorderFactory.createTitledBorder("Selected User Profile"));
        setPreferredSize(new Dimension(200, 180));

        JPanel contentPanel = new JPanel();
        contentPanel.setLayout(new BoxLayout(contentPanel, BoxLayout.Y_AXIS));
        contentPanel.setBorder(BorderFactory.createEmptyBorder(10, 10, 10, 10));

        // Username label at the top
        usernameLabel = new JLabel("No user selected", SwingConstants.CENTER);
        usernameLabel.setAlignmentX(Component.CENTER_ALIGNMENT);
        usernameLabel.setFont(new Font("Arial", Font.BOLD, 14));

        // Avatar in the center
        avatarLabel = new JLabel();
        avatarLabel.setAlignmentX(Component.CENTER_ALIGNMENT);

        // Loading indicator
        loadingLabel = new JLabel("Loading...", SwingConstants.CENTER);
        loadingLabel.setAlignmentX(Component.CENTER_ALIGNMENT);
        loadingLabel.setVisible(false);

        // Panel to hold avatar and loading indicator
        contentPanel.add(usernameLabel);
        contentPanel.add(Box.createVerticalStrut(10));
        contentPanel.add(avatarLabel);
        contentPanel.add(Box.createVerticalStrut(10));
        contentPanel.add(loadingLabel);

        add(contentPanel);
    }

    private void cancelCurrentImageLoader() {
        if (currentImageLoader != null && !currentImageLoader.isDone()) {
            currentImageLoader.cancel(true);
        }
    }

    public void loadUser(User user) {
        cancelCurrentImageLoader(); // Cancel any ongoing image loading

        if (user == null) {
            clear();
            return;
        }

        // Display username immediately
        usernameLabel.setText(user.getUsername());

        // Load avatar asynchronously
        String avatarUrl = user.getAvatarUrl();
        if (avatarUrl != null && !avatarUrl.isEmpty()) {
            loadAvatarAsync(avatarUrl);
        } else {
            // Show default avatar
            avatarLabel.setIcon(createDefaultAvatar());
            loadingLabel.setVisible(false);
        }
    }

    private void loadAvatarAsync(String avatarUrl) {
        // Show loading indicator
        avatarLabel.setIcon(null);
        loadingLabel.setVisible(true);

        // Create SwingWorker to load image in background
        currentImageLoader = new SwingWorker<>() {
            @Override
            protected ImageIcon doInBackground() throws Exception {
                // This runs in a background thread
                byte[] imageData = apiClient.loadAvatar(avatarUrl);
                BufferedImage image = ImageIO.read(new ByteArrayInputStream(imageData));
                if (image != null) {
                    // Resize to thumbnail
                    Image scaledImage = image.getScaledInstance(
                            THUMBNAIL_SIZE, THUMBNAIL_SIZE, Image.SCALE_SMOOTH
                    );
                    return new ImageIcon(scaledImage);
                }
                return null;
            }

            @Override
            protected void done() {
                // This runs on the EDT (Event Dispatch Thread)
                loadingLabel.setVisible(false);
                if (!isCancelled()) {
                    try {
                        ImageIcon icon = get();
                        if (icon != null) {
                            avatarLabel.setIcon(icon);
                        } else {
                            avatarLabel.setIcon(createDefaultAvatar());
                        }
                    } catch (Exception e) {
                        System.err.println("Error loading avatar: " + e.getMessage());
                        avatarLabel.setIcon(createDefaultAvatar());
                    }
                }
            }
        };
        currentImageLoader.execute();
    }

    private ImageIcon createDefaultAvatar() {
        BufferedImage defaultImage = new BufferedImage(
                THUMBNAIL_SIZE, THUMBNAIL_SIZE, BufferedImage.TYPE_INT_ARGB
        );

        // Draw a simple default avatar (circle with initials)
        Graphics2D g2d = defaultImage.createGraphics();
        g2d.setRenderingHint(RenderingHints.KEY_ANTIALIASING, RenderingHints.VALUE_ANTIALIAS_ON);
        g2d.setColor(new Color(200, 200, 200));
        g2d.fillOval(0, 0, THUMBNAIL_SIZE, THUMBNAIL_SIZE);
        g2d.setColor(Color.WHITE);
        g2d.setFont(new Font("Arial", Font.BOLD, 36));
        String text = "?";
        FontMetrics fm = g2d.getFontMetrics();
        int x = (THUMBNAIL_SIZE - fm.stringWidth(text)) / 2;
        int y = ((THUMBNAIL_SIZE - fm.getHeight()) / 2) + fm.getAscent();
        g2d.drawString(text, x, y);
        g2d.dispose();

        return new ImageIcon(defaultImage);
    }

    public void clear() {
        usernameLabel.setText("No user selected");
        avatarLabel.setIcon(null);
        loadingLabel.setVisible(false);
        cancelCurrentImageLoader(); // Cancel any ongoing image loading
    }

    @Override
    public void changed(UsersState usersState) {
        // Do Nothing
    }

    @Override
    public void userSelected(UsersState usersState) {
        User user = usersState.getSelectedUser();
        if (user == null) {
            clear();
            return;
        }
        loadUser(user);
    }

}
