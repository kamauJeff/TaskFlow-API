using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace TaskFlow.Api.Migrations;

public partial class _20261205134636_AddTaskOwnership : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        // 1. Add UserId as nullable temporarily.
        migrationBuilder.AddColumn<string>(
            name: "UserId",
            table: "Tasks",
            type: "text",
            nullable: true
        );

        // 2. Assign existing tasks to the test user.
        // If there are no tasks, no backfill is necessary.
        migrationBuilder.Sql(
            """
            DO $$
            DECLARE
                test_user_id text;
            BEGIN
                IF EXISTS (SELECT 1 FROM "Tasks") THEN

                    SELECT "Id"
                    INTO test_user_id
                    FROM "AspNetUsers"
                    WHERE "Email" = 'testuser@example.com';

                    IF test_user_id IS NULL THEN
                        RAISE EXCEPTION
                            'Existing tasks cannot be assigned because testuser@example.com was not found.';
                    END IF;

                    UPDATE "Tasks"
                    SET "UserId" = test_user_id
                    WHERE "UserId" IS NULL;

                END IF;
            END $$;
            """
        );

        // 3. Make UserId required.
        migrationBuilder.AlterColumn<string>(
            name: "UserId",
            table: "Tasks",
            type: "text",
            nullable: false,
            oldClrType: typeof(string),
            oldType: "text",
            oldNullable: true
        );

        // 4. Create an index for UserId.
        migrationBuilder.CreateIndex(
            name: "IX_Tasks_UserId",
            table: "Tasks",
            column: "UserId"
        );

        // 5. Create the foreign key.
        migrationBuilder.AddForeignKey(
            name: "FK_Tasks_AspNetUsers_UserId",
            table: "Tasks",
            column: "UserId",
            principalTable: "AspNetUsers",
            principalColumn: "Id",
            onDelete: ReferentialAction.Cascade
        );
    }

    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropForeignKey(
            name: "FK_Tasks_AspNetUsers_UserId",
            table: "Tasks"
        );

        migrationBuilder.DropIndex(
            name: "IX_Tasks_UserId",
            table: "Tasks"
        );

        migrationBuilder.DropColumn(
            name: "UserId",
            table: "Tasks"
        );
    }
}